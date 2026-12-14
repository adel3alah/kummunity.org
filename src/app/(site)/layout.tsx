import Link from "next/link";
import { getUser, ROLE_AR } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { Brand, Rights } from "@/components/ui";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { user, session } = await getUser();
  const cur = user.memberships.find((m) => m.organizationId === session.orgId) ?? user.memberships[0];
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3 sm:px-6">
          <Brand dark />
          <nav className="ms-auto flex flex-wrap items-center gap-1 text-sm">
            <Link href="/app" className="rounded-lg px-3 py-2 font-bold text-brand hover:bg-white/10">المنصة</Link>
            {cur && (
              <Link href={`/org?id=${cur.organizationId}`} className="rounded-lg px-3 py-2 hover:bg-white/10">ملف المنظمة والفريق</Link>
            )}
            <Link href="/account" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-white/10">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatar} alt="" className="size-7 rounded-full object-cover" />
              ) : (
                <span className="inline-flex size-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-ink">
                  {user.name.trim().slice(0, 1)}
                </span>
              )}
              <span className="leading-tight">
                <b className="block max-w-36 truncate">{user.name}</b>
                {cur && <small className="text-neutral-400">{ROLE_AR[cur.role]} · {cur.organization.short || cur.organization.name}</small>}
              </span>
            </Link>
            <form action={logout}>
              <button className="rounded-lg px-3 py-2 text-neutral-300 hover:bg-white/10">خروج</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <footer className="bg-ink text-sm">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6"><Rights /></div>
      </footer>
    </div>
  );
}
