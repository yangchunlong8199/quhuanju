"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getConversations, type Conversation } from "@/lib/messages-api";

function formatTime(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  if (diff < 86400000) return "昨天";
  return d.toLocaleDateString("zh-CN");
}

export default function MessagesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getConversations(token)
      .then((r) => setItems(r.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">消息</h1>
      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 py-12 text-center text-zinc-500 dark:border-zinc-600 dark:text-zinc-400">
          暂无消息
          <p className="mt-2 text-sm">在换房请求中与对方沟通会创建对话</p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-zinc-200 dark:divide-zinc-700">
          {items.map((c) => (
            <Link
              key={c.peerId}
              href={`/messages/${c.peerId}`}
              className="flex items-center gap-4 py-4 transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            >
              <div className="h-12 w-12 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-700" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-900 dark:text-zinc-50">
                    {c.peerDisplayName}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {formatTime(c.lastAt)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {c.lastContent}
                </p>
              </div>
              {c.unread > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-2 text-xs text-white">
                  {c.unread > 99 ? "99+" : c.unread}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
