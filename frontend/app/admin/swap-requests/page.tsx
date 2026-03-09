"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getAdminSwapRequests } from "@/lib/admin-api";

interface SwapRow {
  id: number;
  fromUserId: number;
  toUserId: number;
  status: string;
  checkinDate: string;
  checkoutDate: string;
}

const STATUS: Record<string, string> = {
  pending: "待处理",
  accepted: "已接受",
  confirmed: "已确认",
  completed: "已完成",
  rejected: "已拒绝",
  cancelled: "已取消",
};

export default function AdminSwapRequestsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SwapRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getAdminSwapRequests(token)
      .then((r) => setItems(r.items as SwapRow[]))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">换房请求</h1>
      {loading ? (
        <div className="mt-6 h-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-700" />
      ) : (
        <div className="mt-6 overflow-x-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-800">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-700">
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">申请人</th>
                <th className="px-4 py-3 text-left">房主</th>
                <th className="px-4 py-3 text-left">日期</th>
                <th className="px-4 py-3 text-left">状态</th>
              </tr>
            </thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id} className="border-b border-zinc-100 dark:border-zinc-700">
                  <td className="px-4 py-3">{r.id}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/users/${r.fromUserId}`}
                      className="text-[#4A90E2] hover:underline"
                    >
                      #{r.fromUserId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/users/${r.toUserId}`} className="text-[#4A90E2] hover:underline">
                      #{r.toUserId}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {r.checkinDate} ~ {r.checkoutDate}
                  </td>
                  <td className="px-4 py-3">{STATUS[r.status] || r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {items.length === 0 && (
            <p className="p-8 text-center text-zinc-500">暂无数据（需管理员权限）</p>
          )}
        </div>
      )}
    </div>
  );
}
