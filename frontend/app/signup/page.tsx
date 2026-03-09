"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { register } from "@/lib/auth-api";

export default function SignupPage() {
  const router = useRouter();
  const { loginWithResponse } = useAuth();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [interestTags, setInterestTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const TAGS = ["音乐", "旅行", "美食", "摄影", "运动", "艺术", "阅读", "户外"];
  const toggleTag = (tag: string) => {
    setInterestTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !code) {
      setError("手机号和验证码必填");
      return;
    }
    if (!/^1\d{10}$/.test(phone)) {
      setError("手机号格式无效");
      return;
    }
    if (interestTags.length < 3) {
      setError("请至少选择 3 个兴趣标签");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await register({
        phone,
        code,
        displayName: displayName || undefined,
        interestTags,
      });
      loginWithResponse(res);
      router.push("/account");
    } catch (e) {
      setError(e instanceof Error ? e.message : "注册失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">注册</h1>
      <p className="mt-1 text-zinc-600 dark:text-zinc-400">开发环境验证码：123456</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            手机号 *
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="13800138000"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            验证码 *
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="123456"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={loading}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            昵称（选填）
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="你的昵称"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={loading}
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
          disabled={loading}
          className="w-full rounded-lg bg-[#4A90E2] px-4 py-2 font-medium text-white hover:bg-[#3a7bc8] disabled:opacity-50"
        >
          {loading ? "注册中…" : "注册"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-zinc-500">
        已有账号？{" "}
        <Link href="/login" className="text-[#4A90E2] hover:underline">
          去登录
        </Link>
      </p>
    </div>
  );
}
