"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { createListing } from "@/lib/listings-api";

const PROPERTY_TYPES = [
  { value: "apartment", label: "公寓" },
  { value: "house", label: "独栋房屋" },
  { value: "villa", label: "别墅" },
  { value: "loft", label: "Loft" },
];

const ROOM_TYPES = [
  { value: "entire_home", label: "整套房子" },
  { value: "private_room", label: "独立房间" },
  { value: "shared_room", label: "合住房间" },
];

const AMENITIES = [
  { value: "wifi", label: "WiFi" },
  { value: "kitchen", label: "厨房" },
  { value: "washer", label: "洗衣机" },
  { value: "ac", label: "空调" },
  { value: "parking", label: "停车位" },
  { value: "tv", label: "电视" },
  { value: "heating", label: "暖气" },
];

export default function NewListingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    address: "",
    city: "",
    district: "",
    latitude: "",
    longitude: "",
    propertyType: "apartment",
    roomType: "entire_home",
    maxGuests: 2,
    bedroomCount: 1,
    bedCount: 1,
    bathroomCount: 1,
    amenities: [] as string[],
    imageUrls: "", // 多行，每行一个 URL
    houseRules: "",
  });

  if (!authLoading && !user) {
    router.replace("/login?redirect=/listings/new");
    return null;
  }

  const toggleAmenity = (v: string) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(v) ? f.amenities.filter((x) => x !== v) : [...f.amenities, v],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("请填写标题");
      return;
    }
    if (!form.address.trim()) {
      setError("请填写地址");
      return;
    }
    if (!form.city.trim()) {
      setError("请填写城市");
      return;
    }
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (isNaN(lat) || isNaN(lng)) {
      setError("请填写有效的经纬度（可先用占位如 39.9, 116.4）");
      return;
    }
    const token = localStorage.getItem("quhuanju_access");
    if (!token) {
      router.push("/login");
      return;
    }
    setSaving(true);
    try {
      const urls = form.imageUrls
        .split(/\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const listing = await createListing(token, {
        ...form,
        latitude: lat,
        longitude: lng,
        imageUrls: urls,
        coverImageUrl: urls[0] || undefined,
      });
      router.push(`/listings/${listing.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "发布失败");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/listings" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回列表
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">发布房源</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            标题 *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="给你的房源起个吸引人的标题"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">描述</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            placeholder="介绍一下你的房子和周边..."
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              地址 *
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="详细地址"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              城市 *
            </label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="如：北京"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              区/县
            </label>
            <input
              type="text"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              placeholder="如：海淀区"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              纬度 *
            </label>
            <input
              type="text"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              placeholder="如：39.9042"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              经度 *
            </label>
            <input
              type="text"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              placeholder="如：116.4074"
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              房型
            </label>
            <select
              value={form.propertyType}
              onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            >
              {PROPERTY_TYPES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              出租类型
            </label>
            <select
              value={form.roomType}
              onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            >
              {ROOM_TYPES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              可住人数
            </label>
            <input
              type="number"
              min={1}
              value={form.maxGuests}
              onChange={(e) => setForm({ ...form, maxGuests: parseInt(e.target.value, 10) || 1 })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              卧室
            </label>
            <input
              type="number"
              min={1}
              value={form.bedroomCount}
              onChange={(e) =>
                setForm({ ...form, bedroomCount: parseInt(e.target.value, 10) || 1 })
              }
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              床位
            </label>
            <input
              type="number"
              min={1}
              value={form.bedCount}
              onChange={(e) => setForm({ ...form, bedCount: parseInt(e.target.value, 10) || 1 })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              卫生间
            </label>
            <input
              type="number"
              step={0.5}
              min={0.5}
              value={form.bathroomCount}
              onChange={(e) => setForm({ ...form, bathroomCount: parseFloat(e.target.value) || 1 })}
              className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              disabled={saving}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">设施</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <label key={a.value} className="flex cursor-pointer items-center gap-1">
                <input
                  type="checkbox"
                  checked={form.amenities.includes(a.value)}
                  onChange={() => toggleAmenity(a.value)}
                  className="rounded"
                />
                <span className="text-sm text-zinc-700 dark:text-zinc-300">{a.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            图片 URL（每行一个，可选）
          </label>
          <textarea
            value={form.imageUrls}
            onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
            rows={3}
            placeholder={"https://example.com/photo1.jpg\nhttps://example.com/photo2.jpg"}
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            入住须知
          </label>
          <textarea
            value={form.houseRules}
            onChange={(e) => setForm({ ...form, houseRules: e.target.value })}
            rows={2}
            placeholder="请保持整洁、禁烟等"
            className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            disabled={saving}
          />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-[#4A90E2] px-4 py-2 font-medium text-white hover:bg-[#3a7bc8] disabled:opacity-50"
        >
          {saving ? "发布中…" : "发布"}
        </button>
      </form>
    </div>
  );
}
