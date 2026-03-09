"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { updateMe } from "@/lib/auth-api";

const TAGS = ["音乐", "旅行", "美食", "摄影", "运动", "艺术", "阅读", "户外"];

export default function AccountEditPage() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [interestTags, setInterestTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (user) {
      setDisplayName(user.displayName || "");
      setBio(user.bio || "");
      setInterestTags(user.interestTags || []);
    }
  }, [user, authLoading, router]);

  const toggleTag = (tag: string) => {
    setInterestTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (interestTags.length < 3) {
      setError("请至少选择 3 个兴趣标签");
      return;
    }
    const token = localStorage.getItem("quhuanju_access");
    if (!token) {
      router.push("/login");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateMe(token, { displayName, bio, interestTags });
      await refreshUser();
      router.push("/account");
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="mx-auto w-full max-w-md">
      <Link href="/account" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回个人中心
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">编辑资料</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">昵称</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">简介</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            兴趣标签 * 至少 3 个
          </label>
          <div className="mt-2 flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full px-3 py-1 text-sm ${
                  interestTags.includes(tag)
                    ? "bg-[#4A90E2] text-white"
                    : "bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[#4A90E2] px-4 py-2 font-medium text-white hover:bg-[#3a7bc8] disabled:opacity-50"
        >
          {saving ? "保存中…" : "保存"}
        </button>
      </form>
    </div>
  );
}
