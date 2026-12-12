import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { site } from "@/config/site";
import { logout } from "@/app/admin/actions";

export default async function AdminApp({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Link href="/admin" className="font-display text-2xl">{site.brand.name}</Link>
          <nav className="flex items-center gap-1 text-sm">
            <Link href="/admin/events" className="rounded-full px-3 py-2 text-muted hover:bg-linen hover:text-ink">Events</Link>
            <form action={logout}>
              <button className="rounded-full px-3 py-2 text-muted hover:bg-linen hover:text-ink">Log out</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4">{children}</main>
    </>
  );
}
