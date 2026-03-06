import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
        <nav className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="text-xl font-bold text-[#4A90E2]">
            趣换居
          </Link>
          <div className="flex gap-6">
            <Link href="/listings" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
              找房
            </Link>
            <Link href="/events" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
              活动
            </Link>
            <Link href="/login" className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50">
              登录
            </Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-6 py-24">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
          发现兴趣，交换旅行
        </h1>
        <p className="mt-4 max-w-xl text-center text-lg text-zinc-600 dark:text-zinc-400">
          基于兴趣活动发现附近换房机会，让旅行更有意义
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/listings"
            className="rounded-full bg-[#4A90E2] px-8 py-3 text-center font-medium text-white transition-colors hover:bg-[#3a7bc8]"
          >
            开始探索
          </Link>
          <Link
            href="/listings/new"
            className="rounded-full border border-zinc-300 px-8 py-3 text-center font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            发布房源
          </Link>
        </div>
      </main>
      <footer className="border-t border-zinc-200 py-6 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        © 2026 趣换居
      </footer>
    </div>
  );
}
