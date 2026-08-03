import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ReportForm } from "@/components/report-form";

export const Route = createFileRoute("/report-found")({
  head: () => ({
    meta: [
      { title: "Report a Found Item | Campus Lost & Found" },
      {
        name: "description",
        content:
          "Found something on campus? Log it here with a photo and location so the owner can be traced securely.",
      },
      { property: "og:title", content: "Report a Found Item | Campus Lost & Found" },
      {
        property: "og:description",
        content: "Hand in a found item digitally and help a classmate get it back.",
      },
    ],
  }),
  component: ReportFoundPage,
});

function ReportFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to home
      </Link>
      <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">Report a found item</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Thank you for helping out. Keep the item safe or hand it to the security office after
        submitting this report.
      </p>
      <div className="mt-8">
        <ReportForm type="found" />
      </div>
    </div>
  );
}