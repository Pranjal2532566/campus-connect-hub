import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Public route: signs short-lived URLs for item photos. A photo is served
// only when it is attached to an approved item, or when the caller is the
// uploader (or an admin) for their own pending item.

const querySchema = z.object({
  itemId: z.string().uuid(),
  path: z
    .string()
    .min(1)
    .max(256)
    .regex(/^[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$/, "invalid path")
    .refine((p) => !p.includes(".."), "invalid path"),
});

function newSupabaseFetch(supabaseKey: string): typeof fetch {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
    );
    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }
    // Opaque sb_publishable_ keys are not bearer JWTs.
    if (
      (supabaseKey.startsWith("sb_publishable_") || supabaseKey.startsWith("sb_secret_")) &&
      headers.get("Authorization") === `Bearer ${supabaseKey}`
    ) {
      headers.delete("Authorization");
    }
    headers.set("apikey", supabaseKey);
    return fetch(input, { ...init, headers });
  };
}

async function callerId(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.replace("Bearer ", "");
  if (!token || token.split(".").length !== 3) return null;

  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;

  const supabase = createClient<Database>(url, key, {
    global: { fetch: newSupabaseFetch(key), headers: { Authorization: `Bearer ${token}` } },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getClaims(token);
  return !error && data?.claims?.sub ? data.claims.sub : null;
}

export const Route = createFileRoute("/api/public/item-photo")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const params = new URL(request.url).searchParams;
        const parsed = querySchema.safeParse({
          itemId: params.get("itemId"),
          path: params.get("path"),
        });
        if (!parsed.success) {
          return Response.json({ error: "Invalid request" }, { status: 400 });
        }
        const { itemId, path } = parsed.data;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: item } = await supabaseAdmin
          .from("items")
          .select("reporter_id, approved, photos")
          .eq("id", itemId)
          .maybeSingle();
        if (!item || !item.photos?.includes(path)) {
          return Response.json({ error: "Not found" }, { status: 404 });
        }

        let allowed = Boolean(item.approved);
        if (!allowed) {
          const userId = await callerId(request);
          if (userId) {
            if (userId === item.reporter_id) {
              allowed = true;
            } else {
              const { data: roles } = await supabaseAdmin
                .from("user_roles")
                .select("role")
                .eq("user_id", userId);
              allowed = Boolean(roles?.some((r) => r.role === "admin"));
            }
          }
        }
        if (!allowed) {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const { data } = await supabaseAdmin
          .storage
          .from("item-photos")
          .createSignedUrl(path, 60 * 60);
        return Response.json({ url: data?.signedUrl ?? null });
      },
    },
  },
});
