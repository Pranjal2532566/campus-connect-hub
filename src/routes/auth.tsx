import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { GraduationCap, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search['redirect'] === "string" ? (search['redirect'] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Sign In or Register | Campus Lost & Found" },
      {
        name: "description",
        content:
          "Sign in with your college email to file reports, track claims and chat securely with finders.",
      },
      { property: "og:title", content: "Sign In or Register | Campus Lost & Found" },
      {
        property: "og:description",
        content: "Verified college accounts keep the lost and found portal trustworthy.",
      },
    ],
  }),
  component: AuthPage,
});

function safePath(value?: string) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);
  const target = safePath(redirect);

  useEffect(() => {
    if (!loading && user) navigate({ to: target, replace: true });
  }, [loading, user, target, navigate]);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(data.get("email")),
      password: String(data.get("password")),
    });
    setBusy(false);
    if (error) {
      toast.error("Sign in failed", { description: error.message });
      return;
    }
    toast.success("Welcome back");
  }

  async function register(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    const { data: result, error } = await supabase.auth.signUp({
      email: String(data.get("email")),
      password: String(data.get("password")),
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: String(data.get("name")),
          phone: String(data.get("phone") ?? ""),
          department: String(data.get("department") ?? ""),
        },
      },
    });
    setBusy(false);
    if (error) {
      toast.error("Registration failed", { description: error.message });
      return;
    }
    if (!result.session) {
      setAwaitingConfirm(true);
      toast.success("Check your college email", {
        description: "Confirm your address to activate the account.",
      });
    }
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Google sign-in failed", { description: String(result.error) });
    }
  }

  async function forgot() {
    const email = window.prompt("Enter your college email to reset your password");
    if (!email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      toast.error("Could not send reset link", { description: error.message });
      return;
    }
    toast.success("Reset link sent", { description: "Check your inbox." });
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <div className="mb-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <GraduationCap className="size-6" />
        </span>
        <h1 className="mt-4 text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Use your college email so claims stay verified.
        </p>
      </div>

      <div className="glass rounded-3xl p-6">
        {awaitingConfirm ? (
          <div className="space-y-3 text-center">
            <h2 className="font-display text-lg font-bold">Confirm your email</h2>
            <p className="text-sm text-muted-foreground">
              We sent you a confirmation link. Once confirmed, sign in to start filing reports.
            </p>
            <Button variant="outline" className="w-full" onClick={() => setAwaitingConfirm(false)}>
              Back to sign in
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="login">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign in</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6">
              <form className="space-y-4" onSubmit={signIn}>
                <div className="space-y-2">
                  <Label htmlFor="login-email">College email</Label>
                  <Input
                    id="login-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@campus.edu"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input
                    id="login-password"
                    name="password"
                    type="password"
                    required
                    placeholder="••••••••"
                  />
                </div>
                <Button className="w-full gap-2" disabled={busy}>
                  {busy && <Loader2 className="size-4 animate-spin" />} Sign in
                </Button>
              </form>
              <button
                type="button"
                onClick={forgot}
                className="mt-3 w-full text-center text-xs text-muted-foreground hover:text-foreground"
              >
                Forgot password?
              </button>
            </TabsContent>

            <TabsContent value="register" className="mt-6">
              <form className="space-y-4" onSubmit={register}>
                <div className="space-y-2">
                  <Label htmlFor="reg-name">Full name</Label>
                  <Input id="reg-name" name="name" required placeholder="Aarav Sharma" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">College email</Label>
                  <Input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@campus.edu"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-phone">Phone number</Label>
                  <Input id="reg-phone" name="phone" type="tel" placeholder="+91 98765 43210" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-dept">Department / year</Label>
                  <Input id="reg-dept" name="department" placeholder="BCA, 3rd year" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">Password</Label>
                  <Input
                    id="reg-password"
                    name="password"
                    type="password"
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                  />
                </div>
                <Button className="w-full gap-2" disabled={busy}>
                  {busy && <Loader2 className="size-4 animate-spin" />} Create account
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        )}

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>
        <Button variant="outline" className="w-full" onClick={google}>
          Continue with Google
        </Button>
      </div>
    </div>
  );
}
