"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) return <div className="p-8">加载中…</div>;
  if (!user) return null;

  const nav = [
    { href: "/admin", label: "概览" },
    { href: "/admin/users", label: "用户" },
    { href: "/admin/listings", label: "房源" },
    { href: "/admin/swap-requests", label: "换房" },
  ];

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-900">
      <header className="border-b bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/admin" className="font-bold text-[#4A90E2]">
            后台
          </Link>
          <nav className="flex gap-4">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={pathname === n.href ? "font-medium text-[#4A90E2]" : "text-zinc-600"}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-sm text-zinc-500">
            返回
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-6">{children}</main>
    </div>
  );
}
