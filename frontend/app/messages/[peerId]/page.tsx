"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getMessages, sendMessage, type Message } from "@/lib/messages-api";
import { getUser } from "@/lib/users-api";

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const peerId = typeof params.peerId === "string" ? parseInt(params.peerId, 10) : NaN;
  const { user, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState("");
  const [peerName, setPeerName] = useState(`用户${peerId}`);
  const [hasMore, setHasMore] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || isNaN(peerId)) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    Promise.all([getMessages(token, peerId), getUser(peerId).catch(() => null)])
      .then(([r, u]) => {
        setMessages(r.items);
        setHasMore(r.hasMore);
        if (u) setPeerName(u.displayName);
      })
      .catch(() => setMessages([]))
      .finally(() => setLoading(false));
  }, [user, peerId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [messages]);

  const loadMore = () => {
    if (!hasMore || messages.length === 0) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    const first = messages[0];
    getMessages(token, peerId, { before: first.createdAt, limit: 30 }).then((r) => {
      setMessages([...r.items, ...messages]);
      setHasMore(r.hasMore);
    });
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const token = localStorage.getItem("quhuanju_access");
    if (!token) return;
    setInput("");
    setSending(true);
    try {
      const msg = await sendMessage(token, peerId, { content: text });
      setMessages((prev) => [...prev, msg]);
    } catch {
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  if (authLoading || !user) return null;
  if (isNaN(peerId)) {
    router.replace("/messages");
    return null;
  }

  return (
    <div className="flex h-[calc(100vh-12rem)] flex-col">
      <div className="flex items-center gap-4 border-b border-zinc-200 px-4 py-3 dark:border-zinc-700">
        <Link href="/messages" className="text-[#4A90E2] hover:underline">
          ←
        </Link>
        <h1 className="font-medium text-zinc-900 dark:text-zinc-50">{peerName}</h1>
      </div>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-4"
        onScroll={(e) => {
          const el = e.target as HTMLDivElement;
          if (el.scrollTop < 50 && hasMore) loadMore();
        }}
      >
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-12 w-3/4 animate-pulse rounded-lg ${
                  i % 2
                    ? "ml-0 bg-zinc-200 dark:bg-zinc-700"
                    : "ml-auto mr-0 bg-zinc-300 dark:bg-zinc-600"
                }`}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.senderId === user.id ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                    m.senderId === user.id
                      ? "bg-[#4A90E2] text-white"
                      : "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words text-sm">{m.content}</p>
                  <p
                    className={`mt-1 text-xs ${
                      m.senderId === user.id ? "text-blue-100" : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {new Date(m.createdAt).toLocaleTimeString("zh-CN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-zinc-200 p-4 dark:border-zinc-700">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入消息..."
            className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="rounded-lg bg-[#4A90E2] px-4 py-2 text-white hover:bg-[#3a7bc8] disabled:opacity-50"
          >
            发送
          </button>
        </form>
      </div>
    </div>
  );
}
