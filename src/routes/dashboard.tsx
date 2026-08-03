import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, MessageCircle, Pencil, Settings, Trash2, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { statusLabel } from "@/lib/items";
import { fetchMyItems } from "@/lib/items-api";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard | Campus Lost & Found" },
      {
        name: "description",
        content:
          "Track your lost and found reports, match notifications, secure messages and profile settings in one place.",
      },
      { property: "og:title", content: "My Dashboard | Campus Lost & Found" },
      {
        property: "og:description",
        content: "Manage your campus lost and found reports and claim activity.",
      },
    ],
  }),
  component: DashboardPage,
});

const notifications = [
  {
    title: "Possible match found for your iPhone 13",
    detail: "A phone matching your description was handed in at the Library help desk.",
    time: "2 hours ago",
  },
  {
    title: "Claim request on your found calculator",
    detail: "R. Menon submitted an ownership proof for report #lf-1042.",
    time: "Yesterday",
  },
  {
    title: "Report approved by admin",
    detail: "Your report #lf-1044 is now visible in public search.",
    time: "2 days ago",
  },
];

const messages = [
  { from: "Finder · anonymous", text: "Is the case navy blue with a small crack?", time: "10:24" },
  { from: "You", text: "Yes, and the lock screen is a golden retriever photo.", time: "10:31" },
  { from: "Finder · anonymous", text: "That's the one. Security desk at 4 pm?", time: "10:33" },
];

function DashboardPage() {
  const { user } = useAuth();
  const { data: items = [] } = useQuery({
    queryKey: ["my-items", user?.id],
    queryFn: () => fetchMyItems(user!.id),
    enabled: Boolean(user),
  });
  const myLost = items.filter((i) => i.type === "lost").slice(0, 3);
  const myFound = items.filter((i) => i.type === "found").slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-extrabold sm:text-4xl">My dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">Aarav Sharma · BCA, 3rd year</p>
        </div>
        <Button variant="outline" className="shrink-0 gap-2">
          <Settings className="size-4" /> Profile settings
        </Button>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: "My lost reports", value: myLost.length },
          { label: "My found reports", value: myFound.length },
          { label: "Items recovered", value: 2 },
        ].map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-3xl font-extrabold text-primary">{s.value}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="lost" className="mt-10">
        <TabsList className="flex-wrap">
          <TabsTrigger value="lost">My lost reports</TabsTrigger>
          <TabsTrigger value="found">My found reports</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {(["lost", "found"] as const).map((kind) => (
          <TabsContent key={kind} value={kind} className="mt-6 space-y-4">
            {(kind === "lost" ? myLost : myFound).map((item) => (
              <div
                key={item.id}
                className="glass grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl p-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/item/$id"
                      params={{ id: item.id }}
                      className="truncate font-display font-bold hover:text-primary"
                    >
                      {item.title}
                    </Link>
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      {statusLabel[item.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {item.category} · {item.location}
                  </p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Edit ${item.title}`}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Delete ${item.title}`}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </TabsContent>
        ))}

        <TabsContent value="notifications" className="mt-6 space-y-4">
          {notifications.map((n) => (
            <div key={n.title} className="glass flex gap-4 rounded-2xl p-5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Bell className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold">{n.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{n.detail}</p>
                <p className="mt-2 text-xs text-muted-foreground">{n.time}</p>
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="messages" className="mt-6">
          <div className="glass space-y-4 rounded-2xl p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <MessageCircle className="size-4 text-primary" /> Secure chat · report #lf-1041
            </p>
            <div className="space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.from === "You"
                      ? "ml-auto bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  <p className="text-[11px] opacity-70">
                    {m.from} · {m.time}
                  </p>
                  <p className="mt-0.5">{m.text}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Personal contact details stay hidden until both sides agree to share.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="glass rounded-2xl p-6">
            <h2 className="flex items-center gap-2 font-display font-bold">
              <TrendingUp className="size-4 text-primary" /> Most reported categories
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {[
                ["Mobile Phones", 72],
                ["College ID", 58],
                ["Water Bottle", 41],
                ["Earphones", 33],
              ].map(([label, pct]) => (
                <li key={label as string}>
                  <div className="flex justify-between">
                    <span>{label}</span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pct as number}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display font-bold">Recovery success rate</h2>
            <p className="mt-4 font-display text-5xl font-extrabold text-primary">68%</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Of all reports filed this semester, 68% ended with the item returned to its owner —
              most within 48 hours.
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}