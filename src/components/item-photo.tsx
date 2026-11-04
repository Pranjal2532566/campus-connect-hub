import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { categoryIcon } from "@/lib/items";

export function ItemPhoto({
  itemId,
  path,
  category,
  alt,
  className = "",
  iconSize = "size-8",
}: {
  itemId: string;
  path?: string | undefined;
  category: string;
  alt: string;
  className?: string;
  iconSize?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const Icon = categoryIcon(category);

  useEffect(() => {
    let cancelled = false;
    if (!path) {
      setUrl(null);
      return;
    }
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch(
          `/api/public/item-photo?itemId=${encodeURIComponent(itemId)}&path=${encodeURIComponent(path)}`,
          { headers },
        );
        if (!res.ok) throw new Error("photo request failed");
        const json = (await res.json()) as { url: string | null };
        if (!cancelled) setUrl(json.url);
      } catch {
        if (!cancelled) setUrl(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [itemId, path]);

  if (url) {
    return (
      <img src={url} alt={alt} loading="lazy" className={`object-cover ${className}`} />
    );
  }
  return (
    <span className={`grid place-items-center bg-primary-soft text-primary ${className}`}>
      <Icon className={iconSize} />
    </span>
  );
}
