"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function AccountPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return <div className="py-12 text-center text-zinc-500">加载中…</div>;
  }
  if (!user) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">个人中心</h1>
      <div className="mt-6 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700" />
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              {user.displayName || "未设置昵称"}
            </p>
            <p className="text-sm text-zinc-500">{user.phone}</p>
            <p className="mt-1 text-sm">
              信任分：<span className="font-medium text-[#4A90E2]">{user.trustScore}</span>
            </p>
          </div>
        </div>
        {user.interestTags.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-zinc-500">兴趣标签</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {user.interestTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-zinc-100 px-3 py-1 text-sm dark:bg-zinc-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href="/account/edit"
          className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800"
        >
          <span className="font-medium">编辑资料</span>
          <p className="mt-1 text-sm text-zinc-500">修改昵称、简介、兴趣</p>
        </Link>
        <Link
          href="/account/listings"
          className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800"
        >
          <span className="font-medium">我的房源</span>
          <p className="mt-1 text-sm text-zinc-500">管理已发布的房源</p>
        </Link>
        <Link
          href="/listings/new"
          className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800"
        >
          <span className="font-medium">发布房源</span>
          <p className="mt-1 text-sm text-zinc-500">添加您的房源</p>
        </Link>
      </div>
    </div>
  );
}
