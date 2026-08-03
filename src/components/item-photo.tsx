import { useEffect, useState } from "react";
import { signedPhotoUrl } from "@/lib/items-api";
import { categoryIcon } from "@/lib/items";

export function ItemPhoto({
  path,
  category,
  alt,
  className = "",
  iconSize = "size-8",
}: {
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
    signedPhotoUrl(path).then((u) => {
      if (!cancelled) setUrl(u);
    });
    return () => {
      cancelled = true;
    };
  }, [path]);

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
