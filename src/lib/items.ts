import {
  Smartphone,
  Laptop,
  Wallet,
  ShoppingBag,
  KeyRound,
  IdCard,
  BookOpen,
  Headphones,
  Watch,
  Backpack,
  CupSoda,
  Calculator,
  Cable,
  Package,
  type LucideIcon,
} from "lucide-react";

export type ItemType = "lost" | "found";
export type ItemStatus = "open" | "matched" | "returned";

export type Item = {
  id: string;
  title: string;
  category: string;
  type: ItemType;
  status: ItemStatus;
  description: string;
  building: string;
  location: string;
  date: string;
  time?: string;
  reporter: string;
  reward?: string;
  color?: string;
  brand?: string;
};

export const categories: { name: string; icon: LucideIcon }[] = [
  { name: "Mobile Phones", icon: Smartphone },
  { name: "Laptop", icon: Laptop },
  { name: "Wallet", icon: Wallet },
  { name: "Purse", icon: ShoppingBag },
  { name: "Keys", icon: KeyRound },
  { name: "College ID", icon: IdCard },
  { name: "Books", icon: BookOpen },
  { name: "Earphones", icon: Headphones },
  { name: "Watch", icon: Watch },
  { name: "Bag", icon: Backpack },
  { name: "Water Bottle", icon: CupSoda },
  { name: "Calculator", icon: Calculator },
  { name: "Charger", icon: Cable },
  { name: "Others", icon: Package },
];

export const buildings = [
  "Main Block",
  "Library",
  "Science Block",
  "Computer Lab",
  "Canteen",
  "Sports Complex",
  "Hostel",
  "Auditorium",
];

export function categoryIcon(name: string): LucideIcon {
  return categories.find((c) => c.name === name)?.icon ?? Package;
}

export const items: Item[] = [
  {
    id: "lf-1041",
    title: "Black iPhone 13 with blue case",
    category: "Mobile Phones",
    type: "lost",
    status: "open",
    description:
      "Lost my black iPhone 13 in a navy blue silicone case. Lock screen has a photo of a golden retriever. Please contact if found.",
    building: "Library",
    location: "Library — 2nd floor reading hall, near window seats",
    date: "2026-07-30",
    time: "16:20",
    reporter: "Aarav S. (BCA, 3rd year)",
    reward: "₹500",
    color: "Black",
    brand: "Apple",
  },
  {
    id: "lf-1042",
    title: "Casio scientific calculator FX-991",
    category: "Calculator",
    type: "found",
    status: "matched",
    description:
      "Found a Casio FX-991 calculator with the name 'R. Menon' written on the back cover. Submitted to the security office.",
    building: "Science Block",
    location: "Science Block — Room 204",
    date: "2026-08-01",
    reporter: "Security Office",
    color: "Grey",
    brand: "Casio",
  },
  {
    id: "lf-1043",
    title: "College ID card — Sneha Kulkarni",
    category: "College ID",
    type: "found",
    status: "open",
    description: "ID card found near the canteen billing counter. Kept safely at the help desk.",
    building: "Canteen",
    location: "Canteen — billing counter",
    date: "2026-08-02",
    reporter: "Canteen Staff",
  },
  {
    id: "lf-1044",
    title: "Brown leather wallet",
    category: "Wallet",
    type: "lost",
    status: "open",
    description:
      "Brown bi-fold leather wallet containing bus pass and library card. Cash is not important, documents are.",
    building: "Sports Complex",
    location: "Sports Complex — basketball court bench",
    date: "2026-07-28",
    time: "18:45",
    reporter: "Imran K. (BBA, 2nd year)",
    color: "Brown",
  },
  {
    id: "lf-1045",
    title: "Blue Milton water bottle",
    category: "Water Bottle",
    type: "found",
    status: "returned",
    description: "Steel blue bottle with a dent on the base. Returned to owner on 1 Aug.",
    building: "Computer Lab",
    location: "Computer Lab 3 — last row",
    date: "2026-07-27",
    reporter: "Lab Assistant",
    color: "Blue",
    brand: "Milton",
  },
  {
    id: "lf-1046",
    title: "Boat Airdopes earbuds case",
    category: "Earphones",
    type: "lost",
    status: "open",
    description: "White charging case, left earbud missing. Lost somewhere between hostel and main gate.",
    building: "Hostel",
    location: "Hostel Block B — corridor",
    date: "2026-08-01",
    time: "09:10",
    reporter: "Dev P. (BCA, 1st year)",
    color: "White",
    brand: "boAt",
  },
  {
    id: "lf-1047",
    title: "Set of 3 keys with red keychain",
    category: "Keys",
    type: "found",
    status: "open",
    description: "Three keys on a red plastic keychain, found on the auditorium steps.",
    building: "Auditorium",
    location: "Auditorium — main entrance steps",
    date: "2026-08-03",
    reporter: "Housekeeping",
    color: "Red",
  },
  {
    id: "lf-1048",
    title: "Grey Wildcraft backpack",
    category: "Bag",
    type: "lost",
    status: "open",
    description: "Grey backpack with a physics notebook, sketch pens and a spare charger inside.",
    building: "Main Block",
    location: "Main Block — seminar hall",
    date: "2026-07-31",
    reporter: "Priya R. (BSc, 2nd year)",
    color: "Grey",
    brand: "Wildcraft",
  },
];

export function getItem(id: string) {
  return items.find((i) => i.id === id);
}

export const statusLabel: Record<ItemStatus, string> = {
  open: "Open",
  matched: "Possible match",
  returned: "Returned",
};

/** Lightweight similarity used by the smart-matching preview. */
export function possibleMatches(item: Item) {
  return items
    .filter((other) => other.type !== item.type)
    .map((other) => {
      let score = 0;
      if (other.category === item.category) score += 45;
      if (other.building === item.building) score += 20;
      if (other.color && other.color === item.color) score += 15;
      if (other.brand && other.brand === item.brand) score += 15;
      const words = item.title.toLowerCase().split(/\s+/);
      if (words.some((w) => w.length > 3 && other.title.toLowerCase().includes(w))) score += 20;
      return { item: other, score: Math.min(score, 98) };
    })
    .filter((m) => m.score >= 50)
    .sort((a, b) => b.score - a.score);
}