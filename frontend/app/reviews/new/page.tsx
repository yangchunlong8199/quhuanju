"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getSwapRequest, type SwapRequest } from "@/lib/swap-api";
import { createReview } from "@/lib/reviews-api";

function ReviewForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const swapRequestId = parseInt(searchParams.get("swapRequestId") || "0", 10);
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [request, setRequest] = useState<SwapRequest | null>(null);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.replace("/login");
    if (!swapRequestId) router.replace("/swap-requests");
  }, [authLoading, user, router, swapRequestId]);

  useEffect(() => {
    if (!user || !swapRequestId) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getSwapRequest(token, swapRequestId)
      .then((r) => setRequest(r))
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [user, swapRequestId]);

  const reviewedUserId =
    request && user ? (request.fromUserId === user.id ? request.toUserId : request.fromUserId) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewedUserId) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    setSubmitting(true);
    setError("");
    try {
      await createReview(token, {
        swapRequestId,
        reviewedUserId,
        overallRating: rating,
        content: content.trim() || undefined,
      });
      router.push(`/users/${reviewedUserId}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return null;
  if (!swapRequestId) return null;

  if (loading) return <div className="mx-auto max-w-md px-4 py-8">加载中…</div>;
  if (!request)
    return (
      <div className="mx-auto max-w-md px-4 py-8">
        <p className="text-zinc-500">换房请求不存在</p>
        <Link href="/swap-requests" className="mt-4 block text-[#4A90E2] hover:underline">
          返回
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-md px-4 py-8">
      <Link
        href={`/swap-requests/${swapRequestId}`}
        className="text-sm text-[#4A90E2] hover:underline"
      >
        ← 返回换房详情
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">评价对方</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            评分 *
          </label>
          <div className="mt-2 flex gap-2">
            {[1, 2, 3, 4, 5].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                className={`text-2xl ${rating >= r ? "text-amber-400" : "text-zinc-300 dark:text-zinc-600"}`}
              >
                ★
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            评价内容（可选）
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-[#4A90E2] px-4 py-2 font-medium text-white hover:bg-[#3a7bc8] disabled:opacity-50"
        >
          {submitting ? "提交中…" : "提交评价"}
        </button>
      </form>
    </div>
  );
}

export default function NewReviewPage() {
  return (
    <Suspense fallback={<div className="px-4 py-8">加载中…</div>}>
      <ReviewForm />
    </Suspense>
  );
}
