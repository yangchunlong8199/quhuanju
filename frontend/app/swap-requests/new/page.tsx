"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getListing, getMyListings } from "@/lib/listings-api";
import { createSwapRequest } from "@/lib/swap-api";
import type { Listing } from "@/lib/listings-api";

function NewSwapRequestContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const toListingId = parseInt(searchParams.get("listingId") || "0", 10);
  const { user, loading: authLoading } = useAuth();
  const [toListing, setToListing] = useState<Listing | null>(null);
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    fromListingId: 0,
    checkinDate: "",
    checkoutDate: "",
    requestMessage: "",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/swap-requests/new");
      return;
    }
    if (isNaN(toListingId) || toListingId <= 0) {
      router.replace("/listings");
      return;
    }
  }, [authLoading, user, router, toListingId]);

  useEffect(() => {
    if (!user || !toListingId) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    Promise.all([
      getListing(toListingId).catch(() => null),
      getMyListings(token).then((r) => r.items),
    ]).then(([listing, items]) => {
      setToListing(listing);
      setMyListings(items);
      if (items.length > 0 && !form.fromListingId) {
        setForm((f) => ({ ...f, fromListingId: items[0].id }));
      }
      setLoading(false);
    });
  }, [user, toListingId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.fromListingId) {
      setError("请选择您要用于交换的房源");
      return;
    }
    if (!form.checkinDate || !form.checkoutDate) {
      setError("请选择入住和退房日期");
      return;
    }
    if (new Date(form.checkoutDate) <= new Date(form.checkinDate)) {
      setError("退房日期须晚于入住日期");
      return;
    }
    const token = localStorage.getItem("quhuanju_access");
    if (!token) {
      router.push("/login");
      return;
    }
    setSubmitting(true);
    try {
      await createSwapRequest(token, {
        toListingId,
        fromListingId: form.fromListingId,
        checkinDate: form.checkinDate,
        checkoutDate: form.checkoutDate,
        requestMessage: form.requestMessage.trim() || undefined,
      });
      router.push("/swap-requests");
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return null;
  if (isNaN(toListingId) || toListingId <= 0) return null;

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="h-8 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
        <div className="mt-6 h-32 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    );
  }

  if (!toListing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-zinc-500">房源不存在</p>
        <Link href="/listings" className="mt-4 inline-block text-[#4A90E2] hover:underline">
          返回列表
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href={`/listings/${toListingId}`} className="text-sm text-[#4A90E2] hover:underline">
        ← 返回房源
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">发起换房</h1>
      <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">目标房源</p>
        <p className="font-medium text-zinc-900 dark:text-zinc-50">{toListing.title}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {toListing.city}
          {toListing.district ? ` · ${toListing.district}` : ""}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            用您的房源交换 *
          </label>
          <select
            value={form.fromListingId || ""}
            onChange={(e) => setForm({ ...form, fromListingId: parseInt(e.target.value, 10) || 0 })}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            required
          >
            <option value="">请选择</option>
            {myListings.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title} · {l.city}
              </option>
            ))}
          </select>
          {myListings.length === 0 && (
            <p className="mt-2 text-sm text-amber-600">
              您还没有房源，
              <Link href="/listings/new" className="text-[#4A90E2] hover:underline">
                先发布
              </Link>
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              入住日期 *
            </label>
            <input
              type="date"
              value={form.checkinDate}
              onChange={(e) => setForm({ ...form, checkinDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              退房日期 *
            </label>
            <input
              type="date"
              value={form.checkoutDate}
              onChange={(e) => setForm({ ...form, checkoutDate: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            留言（可选）
          </label>
          <textarea
            value={form.requestMessage}
            onChange={(e) => setForm({ ...form, requestMessage: e.target.value })}
            rows={4}
            placeholder="介绍一下自己，为什么想换房..."
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={submitting || myListings.length === 0}
          className="w-full rounded-lg bg-[#4A90E2] px-4 py-2 font-medium text-white hover:bg-[#3a7bc8] disabled:opacity-50"
        >
          {submitting ? "提交中…" : "发送换房请求"}
        </button>
      </form>
    </div>
  );
}

export default function NewSwapRequestPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-8">加载中…</div>}>
      <NewSwapRequestContent />
    </Suspense>
  );
}
