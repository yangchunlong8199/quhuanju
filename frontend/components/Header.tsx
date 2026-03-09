"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getUnreadCount } from "@/lib/messages-api";

export function Header() {
  const { user, logout } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getUnreadCount(token)
      .then((r) => setUnread(r.count))
      .catch(() => {});
  }, [user]);

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900 sm:px-6">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-xl font-bold text-[#4A90E2]">
          趣换居
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/listings"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
          >
            找房
          </Link>
          <Link
            href="/events"
            className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
          >
            活动
          </Link>
          {user && (
            <Link
              href="/messages"
              className="relative text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
            >
              消息
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] text-white">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          )}
          {user && (
            <Link
              href="/swap-requests"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
            >
              我的换房
            </Link>
          )}
          {user?.isAdmin && (
            <Link
              href="/admin"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
            >
              后台
            </Link>
          )}
          {user ? (
            <>
              <Link
                href="/account"
                className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
              >
                个人中心
              </Link>
              <button
                onClick={logout}
                className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 sm:text-base"
              >
                退出
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50 sm:text-base"
            >
              登录
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
