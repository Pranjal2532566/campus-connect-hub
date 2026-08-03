import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-secondary/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <span className="font-display font-bold">Campus Lost &amp; Found</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            A verified portal that reunites students and staff with their belongings — quickly,
            privately and without endless notice boards.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Portal</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/search" className="hover:text-foreground">
                Search items
              </Link>
            </li>
            <li>
              <Link to="/report-lost" className="hover:text-foreground">
                Report a lost item
              </Link>
            </li>
            <li>
              <Link to="/report-found" className="hover:text-foreground">
                Report a found item
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-foreground">
                My dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Help</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>Claim &amp; verification policy</li>
            <li>Privacy of contact details</li>
            <li>Security office hours</li>
            <li>Frequently asked questions</li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Security office</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" /> Main Block, Ground floor
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" /> +91 80 4000 1200
            </li>
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" /> lostfound@campus.edu
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Campus Lost &amp; Found Portal. Built for the campus community.
      </div>
    </footer>
  );
}