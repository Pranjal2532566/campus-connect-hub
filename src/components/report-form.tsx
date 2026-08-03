import { useState } from "react";
import { ImagePlus, Send } from "lucide-react";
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

export function ReportForm({ type }: { type: ItemType }) {
  const [photos, setPhotos] = useState<string[]>([]);
  const lost = type === "lost";

  return (
    <form
      className="glass space-y-6 rounded-3xl p-6 sm:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        toast.success(
          lost ? "Lost item report submitted" : "Found item report submitted",
          {
            description:
              "Our smart matching will scan the opposite list and notify you if a possible match appears.",
          },
        );
        (e.target as HTMLFormElement).reset();
        setPhotos([]);
      }}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="title">Item name</Label>
          <Input id="title" required placeholder="e.g. Black iPhone 13 with blue case" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select required name="category">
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
          <Select required name="building">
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
            required
            rows={4}
            maxLength={1000}
            placeholder="Colour, brand, distinguishing marks, what was inside…"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">{lost ? "Date lost" : "Date found"}</Label>
          <Input id="date" type="date" required />
        </div>

        <div className="space-y-2">
          <Label htmlFor="time">Time {lost ? "(optional)" : "(optional)"}</Label>
          <Input id="time" type="time" />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="location">{lost ? "Exact place lost" : "Exact place found"}</Label>
          <Input
            id="location"
            required
            placeholder="e.g. Library — 2nd floor reading hall, near window seats"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Contact number</Label>
          <Input
            id="phone"
            type="tel"
            required
            inputMode="tel"
            pattern="[0-9+ ]{8,15}"
            placeholder="+91 98765 43210"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">College email</Label>
          <Input id="email" type="email" required placeholder="you@campus.edu" />
        </div>

        {lost && (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="reward">Reward (optional)</Label>
            <Input id="reward" placeholder="e.g. ₹500" />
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
            onChange={(e) => setPhotos(Array.from(e.target.files ?? []).map((f) => f.name))}
          />
          {photos.length > 0 && (
            <ul className="flex flex-wrap gap-2 pt-1">
              {photos.map((p) => (
                <li
                  key={p}
                  className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"
                >
                  {p}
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
        <Button type="submit" size="lg" className="gap-2">
          <Send className="size-4" /> Submit report
        </Button>
      </div>
    </form>
  );
}