
-- ROLES
CREATE TYPE public.app_role AS ENUM ('student', 'staff', 'admin');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  phone text,
  department text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'student',
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "profiles readable by authenticated" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins delete profiles" ON public.profiles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- auto profile + default role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.email, NEW.raw_user_meta_data->>'phone')
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'student')
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ITEMS
CREATE TABLE public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reporter_name text,
  title text NOT NULL,
  category text NOT NULL,
  type text NOT NULL CHECK (type IN ('lost','found')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','matched','returned')),
  description text NOT NULL DEFAULT '',
  building text,
  location text,
  item_date date NOT NULL DEFAULT CURRENT_DATE,
  item_time text,
  color text,
  brand text,
  reward text,
  photos text[] NOT NULL DEFAULT '{}',
  contact_phone text,
  contact_email text,
  approved boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.items TO authenticated;
GRANT ALL ON public.items TO service_role;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "approved items are public" ON public.items FOR SELECT TO anon USING (approved = true);
CREATE POLICY "items readable" ON public.items FOR SELECT TO authenticated
  USING (approved = true OR auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "create own items" ON public.items FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "update own items" ON public.items FOR UPDATE TO authenticated
  USING (auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "delete own items" ON public.items FOR DELETE TO authenticated
  USING (auth.uid() = reporter_id OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
CREATE TRIGGER items_touch BEFORE UPDATE ON public.items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- CLAIMS
CREATE TABLE public.claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  claimant_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.claims TO authenticated;
GRANT ALL ON public.claims TO service_role;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

CREATE POLICY "claims visible to parties" ON public.claims FOR SELECT TO authenticated USING (
  auth.uid() = claimant_id
  OR public.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.items i WHERE i.id = item_id AND i.reporter_id = auth.uid())
);
CREATE POLICY "create own claims" ON public.claims FOR INSERT TO authenticated WITH CHECK (auth.uid() = claimant_id);
CREATE POLICY "owner updates claims" ON public.claims FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
  OR EXISTS (SELECT 1 FROM public.items i WHERE i.id = item_id AND i.reporter_id = auth.uid())
);
CREATE POLICY "claimant deletes claim" ON public.claims FOR DELETE TO authenticated
  USING (auth.uid() = claimant_id OR public.has_role(auth.uid(), 'admin'));

-- MESSAGES
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "messages visible to parties" ON public.messages FOR SELECT TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);
CREATE POLICY "send own messages" ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = sender_id);

-- NOTIFICATIONS
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own notifications" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update own notifications" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "delete own notifications" ON public.notifications FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- SEED demo reports
INSERT INTO public.items (reporter_name, title, category, type, status, description, building, location, item_date, item_time, color, brand, reward) VALUES
('Aarav S. (BCA, 3rd year)', 'Black iPhone 13 with blue case', 'Mobile Phones', 'lost', 'open', 'Lost my black iPhone 13 in a navy blue silicone case. Lock screen has a photo of a golden retriever.', 'Library', 'Library — 2nd floor reading hall, near window seats', '2026-07-30', '16:20', 'Black', 'Apple', '₹500'),
('Security Office', 'Casio scientific calculator FX-991', 'Calculator', 'found', 'matched', 'Found a Casio FX-991 calculator with the name ''R. Menon'' written on the back cover. Submitted to the security office.', 'Science Block', 'Science Block — Room 204', '2026-08-01', NULL, 'Grey', 'Casio', NULL),
('Canteen Staff', 'College ID card — Sneha Kulkarni', 'College ID', 'found', 'open', 'ID card found near the canteen billing counter. Kept safely at the help desk.', 'Canteen', 'Canteen — billing counter', '2026-08-02', NULL, NULL, NULL, NULL),
('Imran K. (BBA, 2nd year)', 'Brown leather wallet', 'Wallet', 'lost', 'open', 'Brown bi-fold leather wallet containing bus pass and library card. Documents matter more than cash.', 'Sports Complex', 'Sports Complex — basketball court bench', '2026-07-28', '18:45', 'Brown', NULL, NULL),
('Lab Assistant', 'Blue Milton water bottle', 'Water Bottle', 'found', 'returned', 'Steel blue bottle with a dent on the base. Returned to owner on 1 Aug.', 'Computer Lab', 'Computer Lab 3 — last row', '2026-07-27', NULL, 'Blue', 'Milton', NULL),
('Dev P. (BCA, 1st year)', 'Boat Airdopes earbuds case', 'Earphones', 'lost', 'open', 'White charging case, left earbud missing. Lost somewhere between hostel and main gate.', 'Hostel', 'Hostel Block B — corridor', '2026-08-01', '09:10', 'White', 'boAt', NULL),
('Housekeeping', 'Set of 3 keys with red keychain', 'Keys', 'found', 'open', 'Three keys on a red plastic keychain, found on the auditorium steps.', 'Auditorium', 'Auditorium — main entrance steps', '2026-08-03', NULL, 'Red', NULL, NULL),
('Priya R. (BSc, 2nd year)', 'Grey Wildcraft backpack', 'Bag', 'lost', 'open', 'Grey backpack with a physics notebook, sketch pens and a spare charger inside.', 'Main Block', 'Main Block — seminar hall', '2026-07-31', NULL, 'Grey', 'Wildcraft', NULL);
