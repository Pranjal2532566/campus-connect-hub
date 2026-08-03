import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ImagePlus, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { buildings, categories, type ItemType } from "@/lib/items";
import { createItem, uploadPhotos } from "@/lib/items-api";
import { useAuth } from "@/hooks/use-auth";

export function ReportForm({ type }: { type: ItemType }) {
  const lost = type === "lost";
  const navigate = useNavigate();
  const { user, displayName, profile, loading } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  const [category, setCategory] = useState("");
  const [building, setBuilding] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && !user) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
        <h2 className="font-display text-lg font-bold">Sign in to file a report</h2>
        <p className="max-w-sm text-sm text-muted-foreground">
          Reports are tied to a verified campus account so claims stay trustworthy.
        </p>
        <Button onClick={() => navigate({ to: "/auth", search: { redirect: `/report-${type}` } })}>
          Sign in or register
        </Button>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!category || !building) {
      toast.error("Please choose a category and building");
      return;
    }
    setSubmitting(true);
    try {
      const photos = files.length ? await uploadPhotos(user.id, files) : [];
      const id = await createItem(user.id, {
        type,
        title: String(data.get("title") ?? ""),
        category,
        description: String(data.get("description") ?? ""),
        building,
        location: String(data.get("location") ?? ""),
        date: String(data.get("date") ?? ""),
        time: String(data.get("time") ?? "") || undefined,
        color: String(data.get("color") ?? "") || undefined,
        brand: String(data.get("brand") ?? "") || undefined,
        reward: String(data.get("reward") ?? "") || undefined,
        contactPhone: String(data.get("phone") ?? ""),
        contactEmail: String(data.get("email") ?? ""),
        photos,
        reporterName: displayName,
      });
      toast.success(lost ? "Lost item report submitted" : "Found item report submitted", {
        description: "Smart matching is scanning the opposite list right now.",
      });
      navigate({ to: "/item/$id", params: { id } });
    } catch (err) {
      toast.error("Could not submit report", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="glass space-y-6 rounded-3xl p-6 sm:p-8" onSubmit={onSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Item name</Label>
          <Input
            id="title"
            name="title"
            required
            maxLength={120}
            placeholder="e.g. Black iPhone 13 with blue case"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.name} value={c.name}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="building">Building</Label>
          <Select value={building} onValueChange={setBuilding}>
            <SelectTrigger id="building">
              <SelectValue placeholder="Select building" />
            </SelectTrigger>
            <SelectContent>
              {buildings.map((b) => (
                <SelectItem key={b} value={b}>
                  {b}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            required
            rows={4}
            maxLength={1000}
            placeholder="Colour, brand, distinguishing marks, what was inside…"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="color">Colour (optional)</Label>
          <Input id="color" name="color" maxLength={40} placeholder="e.g. Black" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="brand">Brand (optional)</Label>
          <Input id="brand" name="brand" maxLength={40} placeholder="e.g. Apple" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">{lost ? "Date lost" : "Date found"}</Label>
          <Input id="date" name="date" type="date" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="time">Time (optional)</Label>
          <Input id="time" name="time" type="time" />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="location">{lost ? "Exact place lost" : "Exact place found"}</Label>
          <Input
            id="location"
            name="location"
            required
            maxLength={200}
            placeholder="e.g. Library — 2nd floor reading hall, near window seats"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Contact number</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            inputMode="tel"
            pattern="[0-9+ ]{8,15}"
            defaultValue={profile?.phone ?? ""}
            placeholder="+91 98765 43210"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">College email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={profile?.email ?? user?.email ?? ""}
            placeholder="you@campus.edu"
          />
        </div>

        {lost && (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="reward">Reward (optional)</Label>
            <Input id="reward" name="reward" maxLength={40} placeholder="e.g. ₹500" />
          </div>
        )}

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="photos">Photos</Label>
          <label
            htmlFor="photos"
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary/30 bg-primary-soft/40 p-8 text-center transition-colors hover:bg-primary-soft"
          >
            <ImagePlus className="size-6 text-primary" />
            <span className="text-sm font-medium">Upload one or more photos</span>
            <span className="text-xs text-muted-foreground">PNG or JPG, up to 5 MB each</span>
          </label>
          <input
            id="photos"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) =>
              setFiles(Array.from(e.target.files ?? []).filter((f) => f.size <= 5 * 1024 * 1024))
            }
          />
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-2 pt-1">
              {files.map((f) => (
                <li
                  key={f.name}
                  className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"
                >
                  {f.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/60 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Your phone number stays hidden until you accept a claim request.
        </p>
        <Button type="submit" size="lg" className="gap-2" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          {submitting ? "Submitting…" : "Submit report"}
        </Button>
      </div>
    </form>
  );
}
