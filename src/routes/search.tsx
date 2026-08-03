import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PackageSearch, SearchIcon, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ItemCard } from "@/components/item-card";
import { useQuery } from "@tanstack/react-query";
import { buildings, categories } from "@/lib/items";
import { fetchItems } from "@/lib/items-api";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search Lost & Found Items | Campus Portal" },
      {
        name: "description",
        content:
          "Search every reported lost and found item on campus by keyword, category, building, date and status.",
      },
      { property: "og:title", content: "Search Lost & Found Items | Campus Portal" },
      {
        property: "og:description",
        content: "Advanced filters across all lost and found reports on campus.",
      },
    ],
  }),
  component: SearchPage,
});

const ALL = "all";

function SearchPage() {
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const [q, setQ] = useState("");
  const [category, setCategory] = useState(ALL);
  const [building, setBuilding] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [date, setDate] = useState("");

  const results = useMemo(
    () =>
      items.filter((i) => {
        const text = `${i.title} ${i.description} ${i.category} ${i.location}`.toLowerCase();
        return (
          (q.trim() === "" || text.includes(q.trim().toLowerCase())) &&
          (category === ALL || i.category === category) &&
          (building === ALL || i.building === building) &&
          (type === ALL || i.type === type) &&
          (status === ALL || i.status === status) &&
          (date === "" || i.date === date)
        );
      }),
    [items, q, category, building, type, status, date],
  );

  const reset = () => {
    setQ("");
    setCategory(ALL);
    setBuilding(ALL);
    setType(ALL);
    setStatus(ALL);
    setDate("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Search reported items</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Filter across {items.length} reports from students, staff and the security office.
      </p>

      <div className="glass mt-8 space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by keyword — iPhone, wallet, calculator…"
            aria-label="Search by keyword"
            className="h-12 pl-12 text-base"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All categories</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Building</Label>
            <Select value={building} onValueChange={setBuilding}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All buildings</SelectItem>
                {buildings.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Report type</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Lost &amp; found</SelectItem>
                <SelectItem value="lost">Lost only</SelectItem>
                <SelectItem value="found">Found only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>Any status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="matched">Possible match</SelectItem>
                <SelectItem value="returned">Returned</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="date-filter">Date</Label>
            <Input
              id="date-filter"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <SlidersHorizontal className="size-4" />
            {results.length} result{results.length === 1 ? "" : "s"}
          </p>
          <Button variant="ghost" size="sm" onClick={reset}>
            Clear filters
          </Button>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="glass mt-10 flex flex-col items-center gap-3 rounded-3xl p-14 text-center">
          <PackageSearch className="size-10 text-primary" />
          <h2 className="font-display text-lg font-bold">No items match those filters</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Try a broader keyword or clear the filters. New reports arrive throughout the day.
          </p>
          <Button className="mt-2" onClick={reset}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}