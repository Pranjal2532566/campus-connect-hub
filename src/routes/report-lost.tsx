import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ReportForm } from "@/components/report-form";

export const Route = createFileRoute("/report-lost")({
  head: () => ({
    meta: [
      { title: "Report a Lost Item | Campus Lost & Found" },
      {
        name: "description",
        content:
          "Report an item you lost on campus with photos, location and date so finders and the security office can match it fast.",
      },
      { property: "og:title", content: "Report a Lost Item | Campus Lost & Found" },
      {
        property: "og:description",
        content: "File a lost-item report in under a minute and get notified on possible matches.",
      },
    ],
  }),
  component: ReportLostPage,
});

function ReportLostPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to home
      </Link>
      <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">Report a lost item</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        The more detail you add, the better our smart matching works against items already handed in.
      </p>
      <div className="mt-8">
        <ReportForm type="lost" />
      </div>
    </div>
  );
}