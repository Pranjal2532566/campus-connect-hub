import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, PackageSearch, Quote, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemCard } from "@/components/item-card";
import { useQuery } from "@tanstack/react-query";
import { categories } from "@/lib/items";
import { fetchItems } from "@/lib/items-api";
import heroImage from "@/assets/campus-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Campus Lost & Found Portal | Report and Recover Items" },
      {
        name: "description",
        content:
          "Lost something on campus? Report lost and found items, search verified reports and get matched with the finder securely.",
      },
      { property: "og:title", content: "Campus Lost & Found Portal" },
      {
        property: "og:description",
        content:
          "The official campus portal to report lost items, log found items and reunite owners with their belongings.",
      },
    ],
  }),
  component: Index,
});

const testimonials = [
  {
    quote:
      "I lost my laptop charger in the computer lab and had it back the same evening. The match notification did all the work.",
    name: "Priya R.",
    role: "BSc, 2nd year",
  },
  {
    quote:
      "As security staff, this replaced three paper registers. Everything handed in is logged with a photo and a QR code.",
    name: "Mr. Anand",
    role: "Campus Security Office",
  },
  {
    quote:
      "The anonymous chat is brilliant — I could confirm the ID card was mine without sharing my number first.",
    name: "Sneha K.",
    role: "BCom, 1st year",
  },
];

function Index() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const lost = items.filter((i) => i.type === "lost").slice(0, 3);
  const found = items.filter((i) => i.type === "found").slice(0, 3);
  const returned = items.filter((i) => i.status === "returned").length;

  return (
    <div>
      <section className="relative overflow-hidden" style={{ backgroundImage: "var(--gradient-hero)" }}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div className="animate-float-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" /> AI smart matching enabled
            </span>
            <h1 className="mt-5 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Lost Something <span className="text-gradient">on Campus?</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-muted-foreground sm:text-lg">
              File a report in under a minute. We compare every lost report against items handed in
              across campus and connect you with the finder — privately and securely.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2">
                <Link to="/report-lost">
                  Report Lost Item <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link to="/report-found">Report Found Item</Link>
              </Button>
            </div>

            <form
              className="glass mt-8 flex items-center gap-2 rounded-2xl p-2"
              onSubmit={(e) => {
                e.preventDefault();
                navigate({ to: "/search" });
              }}
            >
              <Search className="ml-2 size-5 shrink-0 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search lost and found items"
                placeholder="Search wallet, phone, ID card…"
                className="border-0 bg-transparent shadow-none focus-visible:ring-0"
              />
              <Button type="submit" className="shrink-0">
                Search
              </Button>
            </form>
          </div>

          <div className="animate-float-up relative">
            <img
              src={heroImage}
              alt="Students walking through a sunlit college campus courtyard"
              width={1600}
              height={1000}
              className="rounded-3xl shadow-[var(--shadow-glass)]"
            />
            <div className="glass absolute -bottom-6 left-4 rounded-2xl p-4 sm:left-8">
              <p className="text-xs text-muted-foreground">Possible match found</p>
              <p className="mt-1 font-display text-sm font-bold">Casio FX-991 · 92% similar</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total lost items reported", value: String(items.filter((i) => i.type === "lost").length) },
            { label: "Total found items logged", value: String(items.filter((i) => i.type === "found").length) },
            { label: "Successfully returned", value: String(returned) },
          ].map((s) => (
            <div key={s.label} className="glass hover-lift rounded-3xl p-7 text-center">
              <p className="font-display text-4xl font-extrabold text-gradient">{s.value}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-8">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Browse by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {categories.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              to="/search"
              className="glass hover-lift flex flex-col items-center gap-2 rounded-2xl p-4 text-center"
            >
              <Icon className="size-6 text-primary" />
              <span className="text-xs font-medium">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {[
        { title: "Recent lost items", data: lost },
        { title: "Recent found items", data: found },
      ].map((group) => (
        <section key={group.title} className="mx-auto max-w-6xl px-4 py-12">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <h2 className="truncate text-2xl font-extrabold sm:text-3xl">{group.title}</h2>
            <Button asChild variant="ghost" className="shrink-0 gap-1">
              <Link to="/search">
                View all <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {group.data.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      ))}

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-extrabold sm:text-3xl">What the campus says</h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="glass hover-lift rounded-3xl p-6">
              <Quote className="size-6 text-primary" />
              <blockquote className="mt-4 text-sm leading-relaxed">{t.quote}</blockquote>
              <figcaption className="mt-5 text-sm font-semibold">
                {t.name}
                <span className="block text-xs font-normal text-muted-foreground">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="glass flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
          <PackageSearch className="size-9 text-primary" />
          <h2 className="text-2xl font-extrabold sm:text-3xl">Something missing right now?</h2>
          <p className="max-w-lg text-sm text-muted-foreground">
            Reports filed within 24 hours have the highest recovery rate on campus.
          </p>
          <Button asChild size="lg" className="gap-2">
            <Link to="/report-lost">
              File a report <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
