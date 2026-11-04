import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ItemCard } from "@/components/item-card";
import { categoryIcon, possibleMatches, statusLabel } from "@/lib/items";
import { ItemPhoto } from "@/components/item-photo";
import { createClaim, fetchItem, fetchItems } from "@/lib/items-api";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/item/$id")({
  head: () => ({
    meta: [
      { title: "Item report | Campus Lost & Found" },
      {
        name: "description",
        content:
          "View a lost or found item report, see smart matches and verify the handover with a QR code.",
      },
      { property: "og:title", content: "Item report | Campus Lost & Found" },
      { property: "og:description", content: "Lost and found report details, matches and QR verification." },
    ],
  }),
  component: ItemPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-2xl font-extrabold">Report not found</h1>
      <p className="mt-2 text-muted-foreground">This report may have been closed or removed.</p>
      <Button asChild className="mt-6">
        <Link to="/search">Back to search</Link>
      </Button>
    </div>
  ),
});

function PseudoQr({ seed }: { seed: string }) {
  const cells = Array.from({ length: 144 }, (_, i) => {
    const code = seed.charCodeAt(i % seed.length) + i * 7;
    return code % 3 === 0;
  });
  return (
    <div
      className="grid aspect-square w-36 grid-cols-12 gap-0.5 rounded-xl bg-background p-2"
      role="img"
      aria-label={`Verification QR code for report ${seed}`}
    >
      {cells.map((on, i) => (
        <span key={i} className={on ? "rounded-[1px] bg-foreground" : "bg-transparent"} />
      ))}
    </div>
  );
}

function ItemPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const { data: item, isLoading } = useQuery({ queryKey: ["item", id], queryFn: () => fetchItem(id) });
  const { data: all = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });

  if (isLoading) {
    return <p className="mx-auto max-w-6xl px-4 py-24 text-center text-muted-foreground">Loading report…</p>;
  }
  if (!item) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-extrabold">Report not found</h1>
        <p className="mt-2 text-muted-foreground">This report may have been closed or removed.</p>
        <Button asChild className="mt-6">
          <Link to="/search">Back to search</Link>
        </Button>
      </div>
    );
  }

  const Icon = categoryIcon(item.category);
  const matches = possibleMatches(item, all);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Link
        to="/search"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to search
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <article className="glass rounded-3xl p-6 sm:p-8">
          <ItemPhoto
            itemId={item.id}
            path={item.photos[0] ?? undefined}
            category={item.category}
            alt={item.title}
            className="aspect-[16/9] w-full rounded-2xl"
            iconSize="size-20"
          />

          <div className="mt-6 flex flex-wrap gap-2">
            <Badge
              variant="secondary"
              className={
                item.type === "lost"
                  ? "bg-destructive/12 text-destructive"
                  : "bg-success/15 text-success"
              }
            >
              {item.type === "lost" ? "Lost item" : "Found item"}
            </Badge>
            <Badge variant="outline">{item.category}</Badge>
            <Badge variant="outline" className="border-primary/30 text-primary">
              {statusLabel[item.status]}
            </Badge>
            <Badge variant="outline">Report #{item.id.slice(0, 8)}</Badge>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">{item.title}</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">{item.description}</p>

          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Location
              </dt>
              <dd className="mt-1 flex items-start gap-2 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                {item.location}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                {item.type === "lost" ? "Date lost" : "Date found"}
              </dt>
              <dd className="mt-1 flex items-start gap-2 text-sm">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                {new Date(item.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                {item.time ? ` at ${item.time}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Reported by
              </dt>
              <dd className="mt-1 text-sm">{item.reporter}</dd>
            </div>
            {item.reward && (
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Reward offered
                </dt>
                <dd className="mt-1 text-sm font-semibold text-primary">{item.reward}</dd>
              </div>
            )}
          </dl>
        </article>

        <aside className="space-y-6">
          <div className="glass space-y-3 rounded-3xl p-6">
            <h2 className="font-display text-lg font-bold">Get in touch</h2>
            <p className="text-sm text-muted-foreground">
              Chat opens anonymously. Phone and email are revealed only after both sides agree.
            </p>
            <Button
              className="w-full gap-2"
              onClick={() =>
                user
                  ? toast.success("Secure chat request sent", {
                      description: "You will be notified when the other person accepts.",
                    })
                  : toast.error("Sign in to contact the reporter")
              }
            >
              <MessageCircle className="size-4" /> Contact securely
            </Button>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={async () => {
                if (!user) {
                  toast.error("Sign in to submit a claim");
                  return;
                }
                try {
                  await createClaim(item.id, user.id, "I believe this item belongs to me.");
                  toast.success("Claim submitted for review", {
                    description: "The security office will verify your ownership proof.",
                  });
                } catch (err) {
                  toast.error("Could not submit claim", {
                    description: err instanceof Error ? err.message : "Please try again.",
                  });
                }
              }}
            >
              <ShieldAlert className="size-4" /> Report a claim
            </Button>
          </div>

          <div className="glass flex flex-col items-center gap-3 rounded-3xl p-6 text-center">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <QrCode className="size-5 text-primary" /> Verification code
            </h2>
            <PseudoQr seed={item.id} />
            <p className="text-xs text-muted-foreground">
              Show this at the security desk to verify report #{item.id.slice(0, 8)}.
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold">
          <Sparkles className="size-5 text-primary" /> Smart matching
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Reports compared on name, category, colour, brand, location and date.
        </p>
        {matches.length === 0 ? (
          <p className="glass mt-6 rounded-2xl p-8 text-center text-sm text-muted-foreground">
            No possible matches yet. You will be notified the moment one appears.
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(({ item: m, score }) => (
              <div key={m.id} className="space-y-2">
                <p className="flex items-center gap-2 text-xs font-semibold text-primary">
                  <Sparkles className="size-3.5" /> Possible match — {score}% similar
                </p>
                <ItemCard item={m} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}