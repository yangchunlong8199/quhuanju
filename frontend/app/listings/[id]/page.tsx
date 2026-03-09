"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { getListing, type Listing } from "@/lib/listings-api";

const ROOM_TYPE_LABELS: Record<string, string> = {
  entire_home: "整套房子",
  private_room: "独立房间",
  shared_room: "合住房间",
};

const PROPERTY_LABELS: Record<string, string> = {
  apartment: "公寓",
  house: "独栋房屋",
  villa: "别墅",
  loft: "Loft",
};

const AMENITY_LABELS: Record<string, string> = {
  wifi: "WiFi",
  kitchen: "厨房",
  washer: "洗衣机",
  ac: "空调",
  parking: "停车位",
  tv: "电视",
  heating: "暖气",
};

export default function ListingDetailPage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? parseInt(params.id, 10) : NaN;
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isNaN(id)) {
      setLoading(false);
      return;
    }
    getListing(id)
      .then(setListing)
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (isNaN(id)) {
    router.replace("/listings");
    return null;
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="aspect-video animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-700" />
        <div className="mt-6 h-8 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-zinc-500 dark:text-zinc-400">房源不存在</p>
        <Link href="/listings" className="mt-4 inline-block text-[#4A90E2] hover:underline">
          返回列表
        </Link>
      </div>
    );
  }

  const images =
    listing.imageUrls.length > 0
      ? listing.imageUrls
      : listing.coverImageUrl
        ? [listing.coverImageUrl]
        : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/listings" className="text-sm text-[#4A90E2] hover:underline">
        ← 返回列表
      </Link>

      <div className="mt-4 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
        {images.length > 0 ? (
          <div className="aspect-video">
            <img src={images[0]} alt={listing.title} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div className="flex aspect-video items-center justify-center text-zinc-400">
            暂无图片
          </div>
        )}
      </div>

      <h1 className="mt-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">{listing.title}</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        {listing.city}
        {listing.district ? ` · ${listing.district}` : ""}
        {listing.address ? ` · ${listing.address}` : ""}
      </p>
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-zinc-500 dark:text-zinc-400">
        <span>
          {ROOM_TYPE_LABELS[listing.roomType || ""] || listing.roomType} ·{" "}
          {PROPERTY_LABELS[listing.propertyType || ""] || listing.propertyType}
        </span>
        <span>
          {listing.bedroomCount} 卧 · {listing.bedCount} 床 · {listing.bathroomCount} 卫
        </span>
        <span>最多 {listing.maxGuests} 人</span>
        <span>浏览 {listing.viewCount}</span>
        <Link href={`/users/${listing.userId}`} className="text-[#4A90E2] hover:underline">
          房主主页
        </Link>
      </div>

      {listing.description && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">描述</h2>
          <p className="mt-2 whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
            {listing.description}
          </p>
        </section>
      )}

      {listing.amenities && listing.amenities.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">设施</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {listing.amenities.map((a) => (
              <span key={a} className="rounded-full bg-zinc-200 px-3 py-1 text-sm dark:bg-zinc-700">
                {AMENITY_LABELS[a] || a}
              </span>
            ))}
          </div>
        </section>
      )}

      {listing.availability && listing.availability.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">可换日期</h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {listing.availability.slice(0, 10).join("、")}
            {listing.availability.length > 10 ? ` 等 ${listing.availability.length} 天` : ""}
          </p>
        </section>
      )}

      {listing.houseRules && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">入住须知</h2>
          <p className="mt-2 whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
            {listing.houseRules}
          </p>
        </section>
      )}

      {user && user.id !== listing.userId && (
        <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-700">
          <Link
            href={`/swap-requests/new?listingId=${listing.id}`}
            className="inline-block rounded-lg bg-[#4A90E2] px-6 py-2 font-medium text-white hover:bg-[#3a7bc8]"
          >
            发起换房
          </Link>
        </div>
      )}
    </div>
  );
}
