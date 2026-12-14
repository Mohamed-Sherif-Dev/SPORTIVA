import type { ReactNode } from "react";
import { getI18n } from "@/lib/i18n/server";
import { getCurrentUser, getUserRole } from "@/lib/supabase/auth";
import { AnnouncementBar } from "./AnnouncementBar";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface StorefrontShellProps {
  children: ReactNode;
}

export async function StorefrontShell({ children }: StorefrontShellProps) {
  const [{ locale, dict }, user] = await Promise.all([
    getI18n(),
    getCurrentUser(),
  ]);

  const role = user ? await getUserRole(user.id) : "customer";

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar dict={dict.announcement} />
      <Header
        locale={locale}
        dict={dict.nav}
        isAuthenticated={Boolean(user)}
        isAdmin={role === "admin"}
      />
      <main className="flex-1">{children}</main>
      <Footer dict={dict} />
    </div>
  );
}