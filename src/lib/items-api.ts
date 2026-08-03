import { supabase } from "@/integrations/supabase/client";
import type { Item, ItemStatus, ItemType } from "@/lib/items";

type Row = {
  id: string;
  reporter_id: string | null;
  reporter_name: string | null;
  title: string;
  category: string;
  type: string;
  status: string;
  description: string;
  building: string | null;
  location: string | null;
  item_date: string;
  item_time: string | null;
  color: string | null;
  brand: string | null;
  reward: string | null;
  photos: string[] | null;
  contact_phone: string | null;
  contact_email: string | null;
  approved: boolean;
  created_at: string;
};

export function toItem(row: Row): Item {
  return {
    id: row.id,
    reporterId: row.reporter_id,
    title: row.title,
    category: row.category,
    type: row.type as ItemType,
    status: row.status as ItemStatus,
    description: row.description ?? "",
    building: row.building ?? "",
    location: row.location ?? "",
    date: row.item_date,
    time: row.item_time ?? undefined,
    reporter: row.reporter_name ?? "Campus member",
    reward: row.reward ?? undefined,
    color: row.color ?? undefined,
    brand: row.brand ?? undefined,
    photos: row.photos ?? [],
    contactPhone: row.contact_phone ?? undefined,
    contactEmail: row.contact_email ?? undefined,
    approved: row.approved,
    createdAt: row.created_at,
  };
}

export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(toItem);
}

export async function fetchItem(id: string): Promise<Item | null> {
  const { data, error } = await supabase.from("items").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toItem(data as Row) : null;
}

export async function fetchMyItems(userId: string): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("reporter_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as Row[]).map(toItem);
}

export type NewItemInput = {
  type: ItemType;
  title: string;
  category: string;
  description: string;
  building: string;
  location: string;
  date: string;
  time?: string | undefined;
  color?: string | undefined;
  brand?: string | undefined;
  reward?: string | undefined;
  contactPhone: string;
  contactEmail: string;
  photos: string[];
  reporterName: string;
};

export async function createItem(userId: string, input: NewItemInput) {
  const { data, error } = await supabase
    .from("items")
    .insert({
      reporter_id: userId,
      reporter_name: input.reporterName,
      title: input.title,
      category: input.category,
      type: input.type,
      description: input.description,
      building: input.building,
      location: input.location,
      item_date: input.date,
      item_time: input.time || null,
      color: input.color || null,
      brand: input.brand || null,
      reward: input.reward || null,
      contact_phone: input.contactPhone,
      contact_email: input.contactEmail,
      photos: input.photos,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function deleteItem(id: string) {
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
}

export async function updateItemStatus(id: string, status: ItemStatus) {
  const { error } = await supabase.from("items").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function setItemApproval(id: string, approved: boolean) {
  const { error } = await supabase.from("items").update({ approved }).eq("id", id);
  if (error) throw error;
}

export async function uploadPhotos(userId: string, files: File[]): Promise<string[]> {
  const paths: string[] = [];
  for (const file of files) {
    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("item-photos").upload(path, file);
    if (error) throw error;
    paths.push(path);
  }
  return paths;
}

export async function signedPhotoUrl(path: string): Promise<string | null> {
  const { data } = await supabase.storage.from("item-photos").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

/* ---------- claims, messages, notifications ---------- */

export async function createClaim(itemId: string, claimantId: string, message: string) {
  const { error } = await supabase
    .from("claims")
    .insert({ item_id: itemId, claimant_id: claimantId, message });
  if (error) throw error;
}

export async function fetchMyClaims(userId: string) {
  const { data, error } = await supabase
    .from("claims")
    .select("*, items(title, type)")
    .or(`claimant_id.eq.${userId}`)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchNotifications(userId: string) {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function notify(userId: string, title: string, body: string, link?: string) {
  await supabase.from("notifications").insert({ user_id: userId, title, body, link: link ?? null });
}

export async function markNotificationRead(id: string) {
  await supabase.from("notifications").update({ read: true }).eq("id", id);
}

export async function fetchMessages(itemId: string) {
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .eq("item_id", itemId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function sendMessage(
  itemId: string,
  senderId: string,
  receiverId: string,
  body: string,
) {
  const { error } = await supabase
    .from("messages")
    .insert({ item_id: itemId, sender_id: senderId, receiver_id: receiverId, body });
  if (error) throw error;
}
