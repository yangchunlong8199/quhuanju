"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getSwapRequests, type SwapRequest } from "@/lib/swap-api";

const STATUS_LABELS: Record<string, string> = {
  pending: "待处理",
  accepted: "已接受",
  confirmed: "已确认",
  completed: "已完成",
  rejected: "已拒绝",
  cancelled: "已取消",
};

export default function SwapRequestsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<"all" | "sent" | "received">("all");
  const [items, setItems] = useState<SwapRequest[]>([]);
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
    const t = tab === "all" ? undefined : tab;
    getSwapRequests(token, t)
      .then((r) => setItems(r.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [user, tab]);

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">我的换房</h1>
      <div className="mt-4 flex gap-2 border-b border-zinc-200 dark:border-zinc-700">
        <button
          onClick={() => setTab("all")}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "all" ? "border-[#4A90E2] text-[#4A90E2]" : "border-transparent text-zinc-500"}`}
        >
          全部
        </button>
        <button
          onClick={() => setTab("sent")}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "sent" ? "border-[#4A90E2] text-[#4A90E2]" : "border-transparent text-zinc-500"}`}
        >
          我发出的
        </button>
        <button
          onClick={() => setTab("received")}
          className={`border-b-2 px-4 py-2 text-sm font-medium ${tab === "received" ? "border-[#4A90E2] text-[#4A90E2]" : "border-transparent text-zinc-500"}`}
        >
          收到的
        </button>
      </div>
      {loading ? (
        <div className="mt-6 h-24 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed py-12 text-center text-zinc-500">
          暂无换房请求
          <Link href="/listings" className="ml-2 text-[#4A90E2] hover:underline">
            去逛逛
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((r) => (
            <Link
              key={r.id}
              href={`/swap-requests/${r.id}`}
              className="block rounded-xl border bg-white p-4 hover:shadow-md dark:border-zinc-700 dark:bg-zinc-800"
            >
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-zinc-500">
                    {r.fromUserId === user.id ? "您发出的" : "收到的"} · 目标 #{r.toListingId}
                  </p>
                  <p className="font-medium">
                    {r.checkinDate} ~ {r.checkoutDate}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-200 px-3 py-1 text-sm dark:bg-zinc-700">
                  {STATUS_LABELS[r.status] || r.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
