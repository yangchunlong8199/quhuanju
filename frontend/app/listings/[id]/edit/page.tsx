"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getListing, updateListing, type Listing } from "@/lib/listings-api";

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

export default function EditListingPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const [loading, setLoading] = useState(true);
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
    imageUrls: "",
    houseRules: "",
    isAvailable: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (isNaN(id) || !user) return;
    getListing(id)
      .then((l) => {
        if (l.userId !== user.id) {
          router.replace("/account/listings");
          return;
        }
        setForm({
          title: l.title,
          description: l.description || "",
          address: l.address,
          city: l.city,
          district: l.district || "",
          latitude: String(l.latitude),
          longitude: String(l.longitude),
          propertyType: l.propertyType || "apartment",
          roomType: l.roomType || "entire_home",
          maxGuests: l.maxGuests,
          bedroomCount: l.bedroomCount,
          bedCount: l.bedCount,
          bathroomCount: l.bathroomCount,
          amenities: l.amenities || [],
          imageUrls: (l.imageUrls || []).join("\n"),
          houseRules: l.houseRules || "",
          isAvailable: l.isAvailable,
        });
      })
      .catch(() => router.replace("/account/listings"))
      .finally(() => setLoading(false));
  }, [id, user, router]);

  const toggleAmenity = (v: string) => {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(v) ? f.amenities.filter((x) => x !== v) : [...f.amenities, v],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isNaN(id)) return;
    setError("");
    const token = localStorage.getItem("quhuanju_access");
    if (!token) {
      router.push("/login");
      return;
    }
    const lat = parseFloat(form.latitude);
    const lng = parseFloat(form.longitude);
    if (isNaN(lat) || isNaN(lng)) {
      setError("经纬度无效");
      return;
    }
    setSaving(true);
    try {
      const urls = form.imageUrls
        .split(/\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      await updateListing(token, id, {
        ...form,
        latitude: lat,
        longitude: lng,
        imageUrls: urls,
        coverImageUrl: urls[0],
      });
      router.push(`/listings/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !user || loading) return null;
  if (isNaN(id)) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href={`/listings/${id}`} className="text-sm text-[#4A90E2] hover:underline">
        ← 返回详情
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">编辑房源</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div>
          <label className="block text-sm font-medium">标题 *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">描述</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={4}
            className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            disabled={saving}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium">地址 *</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">城市 *</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">区/县</label>
            <input
              type="text"
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">纬度 *</label>
            <input
              type="text"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">经度 *</label>
            <input
              type="text"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium">房型</label>
            <select
              value={form.propertyType}
              onChange={(e) => setForm({ ...form, propertyType: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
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
            <label className="block text-sm font-medium">出租类型</label>
            <select
              value={form.roomType}
              onChange={(e) => setForm({ ...form, roomType: e.target.value })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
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
            <label className="block text-sm font-medium">可住人数</label>
            <input
              type="number"
              min={1}
              value={form.maxGuests}
              onChange={(e) => setForm({ ...form, maxGuests: parseInt(e.target.value, 10) || 1 })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">卧室</label>
            <input
              type="number"
              min={1}
              value={form.bedroomCount}
              onChange={(e) =>
                setForm({ ...form, bedroomCount: parseInt(e.target.value, 10) || 1 })
              }
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">床位</label>
            <input
              type="number"
              min={1}
              value={form.bedCount}
              onChange={(e) => setForm({ ...form, bedCount: parseInt(e.target.value, 10) || 1 })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
          <div>
            <label className="block text-sm font-medium">卫生间</label>
            <input
              type="number"
              step={0.5}
              min={0.5}
              value={form.bathroomCount}
              onChange={(e) => setForm({ ...form, bathroomCount: parseFloat(e.target.value) || 1 })}
              className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
              disabled={saving}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">设施</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <label key={a.value} className="flex cursor-pointer items-center gap-1">
                <input
                  type="checkbox"
                  checked={form.amenities.includes(a.value)}
                  onChange={() => toggleAmenity(a.value)}
                  className="rounded"
                />
                <span className="text-sm">{a.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium">图片 URL（每行一个）</label>
          <textarea
            value={form.imageUrls}
            onChange={(e) => setForm({ ...form, imageUrls: e.target.value })}
            rows={3}
            className="mt-1 w-full rounded-lg border px-3 py-2 font-mono text-sm dark:border-zinc-600 dark:bg-zinc-800"
            disabled={saving}
          />
        </div>
        <div>
          <label className="block text-sm font-medium">入住须知</label>
          <textarea
            value={form.houseRules}
            onChange={(e) => setForm({ ...form, houseRules: e.target.value })}
            rows={2}
            className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800"
            disabled={saving}
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={form.isAvailable}
            onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
          />
          <span className="text-sm">房源可换</span>
        </label>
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
