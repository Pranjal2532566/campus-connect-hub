import { Link } from "@tanstack/react-router";
import { Menu, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

async function signOut() {
  await supabase.auth.signOut();
  window.location.assign("/");
}

const nav = [
  { to: "/", label: "Home" },
  { to: "/search", label: "Search" },
  { to: "/report-lost", label: "Report Lost" },
  { to: "/report-found", label: "Report Found" },
  { to: "/dashboard", label: "Dashboard" },
];

export function SiteHeader() {
  const { user, displayName } = useAuth();
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3">
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-soft)]">
            <ShieldCheck className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-display text-base font-extrabold">
              Campus Lost &amp; Found
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              Official campus recovery portal
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-primary-soft hover:text-foreground"
                activeProps={{ className: "bg-primary-soft text-foreground" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle />
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-32 truncate text-sm font-medium">{displayName}</span>
              <Button size="sm" variant="outline" onClick={signOut}>
                Sign out
              </Button>
            </div>
          ) : (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/auth" search={{ redirect: undefined }}>Sign in</Link>
            </Button>
          )}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetTitle className="px-4 pt-4">Menu</SheetTitle>
              <nav className="flex flex-col gap-1 p-4">
                {nav.map((n) => (
                  <Link
                    key={n.to}
                    to={n.to}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-primary-soft"
                  >
                    {n.label}
                  </Link>
                ))}
                {user ? (
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-2 rounded-lg bg-primary px-3 py-2.5 text-left text-sm font-semibold text-primary-foreground"
                  >
                    Sign out
                  </button>
                ) : (
                  <Link
                    to="/auth"
                    search={{ redirect: undefined }}
                    className="mt-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    Sign in
                  </Link>
                )}
                <Link
                  to="/search"
                  className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-muted-foreground"
                >
                  <Search className="size-4" /> Quick search
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}