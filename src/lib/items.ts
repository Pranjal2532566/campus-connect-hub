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
  reporterId: string | null;
  title: string;
  category: string;
  type: ItemType;
  status: ItemStatus;
  description: string;
  building: string;
  location: string;
  date: string;
  time?: string | undefined;
  reporter: string;
  reward?: string | undefined;
  color?: string | undefined;
  brand?: string | undefined;
  photos: string[];
  contactPhone?: string | undefined;
  contactEmail?: string | undefined;
  approved: boolean;
  createdAt: string;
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

export const statusLabel: Record<ItemStatus, string> = {
  open: "Open",
  matched: "Possible match",
  returned: "Returned",
};

/** Lightweight similarity used by the smart-matching engine. */
export function possibleMatches(item: Item, pool: Item[]) {
  return pool
    .filter((other) => other.type !== item.type && other.id !== item.id)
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
