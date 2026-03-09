"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { getSwapRequest, updateSwapRequest, type SwapRequest } from "@/lib/swap-api";

const STATUS_LABELS: Record<string, string> = {
  pending: "待处理",
  accepted: "已接受",
  confirmed: "已确认",
  completed: "已完成",
  rejected: "已拒绝",
  cancelled: "已取消",
};

export default function SwapRequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const { user, loading: authLoading } = useAuth();
  const [request, setRequest] = useState<SwapRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || isNaN(id)) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    getSwapRequest(token, id)
      .then(setRequest)
      .catch(() => setRequest(null))
      .finally(() => setLoading(false));
  }, [user, id]);

  const doAction = async (action: "accept" | "reject" | "cancel" | "confirm") => {
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    setActioning(true);
    try {
      const updated = await updateSwapRequest(token, id, {
        action,
        responseMessage: action === "reject" ? rejectReason : undefined,
        rejectionReason: action === "reject" ? rejectReason : undefined,
      });
      setRequest(updated);
    } catch (e) {
      alert(e instanceof Error ? e.message : "操作失败");
    } finally {
      setActioning(false);
    }
  };

  if (authLoading || !user) return null;
  if (isNaN(id)) {
    router.replace("/swap-requests");
    return null;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="h-8 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8">
        <p className="text-zinc-500">请求不存在</p>
        <Link href="/swap-requests" className="mt-4 inline-block text-[#4A90E2] hover:underline">
          返回列表
        </Link>
      </div>
    );
  }

  const isFrom = request.fromUserId === user.id;
  const isTo = request.toUserId === user.id;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/swap-requests" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回列表
      </Link>
      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">换房请求</h1>
          <span
            className={`rounded-full px-3 py-1 text-sm ${
              request.status === "pending"
                ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
                : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400"
            }`}
          >
            {STATUS_LABELS[request.status] || request.status}
          </span>
        </div>

        <div className="mt-4 space-y-2 text-sm">
          <p>
            入住：{request.checkinDate} ~ 退房：{request.checkoutDate}
          </p>
          <p>
            目标房源：
            <Link
              href={`/listings/${request.toListingId}`}
              className="text-[#4A90E2] hover:underline"
            >
              #{request.toListingId}
            </Link>
          </p>
          <p>
            交换房源：
            <Link
              href={`/listings/${request.fromListingId}`}
              className="text-[#4A90E2] hover:underline"
            >
              #{request.fromListingId}
            </Link>
          </p>
        </div>

        {request.requestMessage && (
          <div className="mt-4">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">留言</p>
            <p className="mt-1 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
              {request.requestMessage}
            </p>
          </div>
        )}

        {request.responseMessage && (
          <div className="mt-4">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">回复</p>
            <p className="mt-1 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
              {request.responseMessage}
            </p>
          </div>
        )}

        {request.agreementText && (
          <div className="mt-4 rounded-lg bg-zinc-50 p-4 dark:bg-zinc-900">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">换房协议</p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{request.agreementText}</p>
          </div>
        )}

        {(request.status === "pending" ||
          request.status === "accepted" ||
          request.status === "confirmed") && (
          <div className="mt-4">
            <Link
              href={`/messages/${isFrom ? request.toUserId : request.fromUserId}`}
              className="inline-block rounded-lg border border-[#4A90E2] px-4 py-2 text-[#4A90E2] hover:bg-[#4A90E2]/10"
            >
              发消息
            </Link>
          </div>
        )}

        {request.status === "pending" && isTo && (
          <div className="mt-6 flex flex-col gap-3">
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="拒绝时可选填原因"
              rows={2}
              className="rounded-lg border border-zinc-200 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <div className="flex gap-2">
              <button
                onClick={() => doAction("accept")}
                disabled={actioning}
                className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
              >
                接受
              </button>
              <button
                onClick={() => doAction("reject")}
                disabled={actioning}
                className="rounded-lg border border-red-300 px-4 py-2 text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-900/20 disabled:opacity-50"
              >
                拒绝
              </button>
            </div>
          </div>
        )}

        {request.status === "pending" && isFrom && (
          <div className="mt-6">
            <button
              onClick={() => doAction("cancel")}
              disabled={actioning}
              className="rounded-lg border border-zinc-300 px-4 py-2 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-700 disabled:opacity-50"
            >
              取消请求
            </button>
          </div>
        )}

        {request.status === "accepted" && (isFrom || isTo) && (
          <div className="mt-6 flex gap-2">
            <button
              onClick={() => doAction("confirm")}
              disabled={actioning}
              className="rounded-lg bg-[#4A90E2] px-4 py-2 text-white hover:bg-[#3a7bc8] disabled:opacity-50"
            >
              确认换房
            </button>
          </div>
        )}

        {request.status === "confirmed" && (isFrom || isTo) && (
          <div className="mt-6">
            <button
              onClick={() => doAction("complete")}
              disabled={actioning}
              className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
            >
              完成换房
            </button>
          </div>
        )}

        {request.status === "completed" && (isFrom || isTo) && (
          <div className="mt-6">
            <Link
              href={`/reviews/new?swapRequestId=${request.id}`}
              className="inline-block rounded-lg bg-[#4A90E2] px-4 py-2 text-white hover:bg-[#3a7bc8]"
            >
              去评价
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
