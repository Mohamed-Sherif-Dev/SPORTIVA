import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type UserRole = Database["public"]["Enums"]["user_role"];

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

export async function getUserRole(userId: string): Promise<UserRole> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();

  return data?.role === "admin" ? "admin" : "customer";
}

export async function requireUser(redirectTo = "/login") {
  const user = await getCurrentUser();
  if (!user) {
    redirect(redirectTo);
  }
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/login");
  const role = await getUserRole(user.id);

  if (role !== "admin") {
    redirect("/");
  }

  return { user, role };
}

export async function assertAdminAction(): Promise<{ userId: string }> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("Unauthorized: Authentication required.");
  }

  const role = await getUserRole(user.id);
  if (role !== "admin") {
    throw new Error("Forbidden: Admin privileges required.");
  }

  return { userId: user.id };
}