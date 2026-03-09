import Link from "next/link";

export default function AdminDashboard() {
  return (
    <>
      <h1 className="text-2xl font-bold">管理概览</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/users"
          className="rounded-xl border bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800"
        >
          用户管理
        </Link>
        <Link
          href="/admin/listings"
          className="rounded-xl border bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800"
        >
          房源管理
        </Link>
        <Link
          href="/admin/swap-requests"
          className="rounded-xl border bg-white p-6 dark:border-zinc-700 dark:bg-zinc-800"
        >
          换房请求
        </Link>
      </div>
    </>
  );
}
