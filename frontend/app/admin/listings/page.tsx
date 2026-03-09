"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getAdminListings, setListingStatus } from "@/lib/admin-api";

export default function AdminListingsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<{ id: number; title: string; city: string; status: string }[]>(
    []
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getAdminListings(token)
      .then((r) => setItems(r.items as typeof items))
      .catch(() => [])
      .finally(() => setLoading(false));
  }, []);

  const toggle = async (id: number, status: string) => {
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    const next = status === "active" ? "inactive" : "active";
    try {
      await setListingStatus(token, id, next as "active" | "inactive");
      setItems((prev) => prev.map((l) => (l.id === id ? { ...l, status: next } : l)));
    } catch (e) {
      alert(String(e));
    }
  };

  if (!user) return null;
  if (loading) return <div className="mt-6 h-48 animate-pulse rounded bg-zinc-200" />;

  return (
    <div>
      <h1 className="text-2xl font-bold">房源管理</h1>
      <div className="mt-6 overflow-x-auto rounded border bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">标题</th>
              <th className="p-3 text-left">城市</th>
              <th className="p-3 text-left">状态</th>
              <th className="p-3 text-left">操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((l) => (
              <tr key={l.id} className="border-b">
                <td className="p-3">{l.id}</td>
                <td className="p-3">
                  <Link href={`/listings/${l.id}`} className="text-[#4A90E2]">
                    {l.title}
                  </Link>
                </td>
                <td className="p-3">{l.city}</td>
                <td className="p-3">{l.status}</td>
                <td className="p-3">
                  <button onClick={() => toggle(l.id, l.status)} className="text-[#4A90E2]">
                    {l.status === "active" ? "下架" : "上架"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <p className="p-8 text-center text-zinc-500">暂无数据（需管理员）</p>
        )}
      </div>
    </div>
  );
}
