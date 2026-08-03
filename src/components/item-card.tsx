import { Link } from "@tanstack/react-router";
import { CalendarDays, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { categoryIcon, statusLabel, type Item } from "@/lib/items";

export function ItemCard({ item }: { item: Item }) {
  const Icon = categoryIcon(item.category);
  return (
    <Link
      to="/item/$id"
      params={{ id: item.id }}
      className="glass hover-lift group flex flex-col gap-3 rounded-2xl p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <Icon className="size-5" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          <Badge
            className={
              item.type === "lost"
                ? "bg-destructive/12 text-destructive"
                : "bg-success/15 text-success"
            }
            variant="secondary"
          >
            {item.type === "lost" ? "Lost" : "Found"}
          </Badge>
          {item.status !== "open" && (
            <Badge variant="outline" className="border-primary/30 text-primary">
              {statusLabel[item.status]}
            </Badge>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <h3 className="line-clamp-2 font-display text-base font-bold group-hover:text-primary">
          {item.title}
        </h3>
        <p className="mt-1 text-xs font-medium text-muted-foreground">{item.category}</p>
      </div>

      <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>

      <div className="mt-auto space-y-1.5 border-t border-border/60 pt-3 text-xs text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{item.location}</span>
        </p>
        <p className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5 shrink-0" />
          {new Date(item.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
          {item.time ? ` · ${item.time}` : ""}
        </p>
      </div>
    </Link>
  );
}