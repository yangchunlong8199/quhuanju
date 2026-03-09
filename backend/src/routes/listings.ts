import type { FastifyInstance } from "fastify";
import { query } from "../db/index.js";
import { rowToListing, type ListingRow } from "../types/listing.js";

interface CreateListingBody {
  title: string;
  description?: string;
  address: string;
  city: string;
  district?: string;
  latitude: number;
  longitude: number;
  propertyType?: string;
  roomType?: string;
  maxGuests?: number;
  bedroomCount?: number;
  bedCount?: number;
  bathroomCount?: number;
  amenities?: string[];
  coverImageUrl?: string;
  imageUrls?: string[];
  houseRules?: string;
}

interface UpdateListingBody extends Partial<CreateListingBody> {
  isAvailable?: boolean;
}

interface UpdateCalendarBody {
  availability: string[]; // ["2026-05-01", "2026-05-02", ...]
}

export async function listingsRoutes(app: FastifyInstance) {
  // 列表（分页、筛选）
  app.get<{
    Querystring: {
      page?: string;
      limit?: string;
      city?: string;
      sort?: string;
      guests?: string;
      propertyType?: string;
      roomType?: string;
      checkin?: string;
      checkout?: string;
      minBedrooms?: string;
      swLat?: string;
      swLng?: string;
      neLat?: string;
      neLng?: string;
    };
  }>("/listings", async (req, reply) => {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || "20", 10)));
    const city = req.query.city?.trim();
    const sort = req.query.sort || "created_at";
    const guests = parseInt(req.query.guests || "0", 10);
    const propertyType = req.query.propertyType?.trim();
    const roomType = req.query.roomType?.trim();
    const checkin = req.query.checkin?.trim();
    const checkout = req.query.checkout?.trim();
    const minBedrooms = parseInt(req.query.minBedrooms || "0", 10);
    const swLat = parseFloat(req.query.swLat || "");
    const swLng = parseFloat(req.query.swLng || "");
    const neLat = parseFloat(req.query.neLat || "");
    const neLng = parseFloat(req.query.neLng || "");

    const offset = (page - 1) * limit;
    const validSort = ["created_at", "updated_at", "view_count"].includes(sort)
      ? sort
      : "created_at";
    const orderCol =
      validSort === "view_count"
        ? "view_count"
        : validSort === "updated_at"
          ? "updated_at"
          : "created_at";

    let sql = `SELECT * FROM listings WHERE status = 'active' AND is_available = true`;
    const params: unknown[] = [];
    let i = 1;

    if (city) {
      sql += ` AND city = $${i++}`;
      params.push(city);
    }
    if (guests > 0) {
      sql += ` AND max_guests >= $${i++}`;
      params.push(guests);
    }
    if (propertyType) {
      sql += ` AND property_type = $${i++}`;
      params.push(propertyType);
    }
    if (roomType) {
      sql += ` AND room_type = $${i++}`;
      params.push(roomType);
    }
    if (minBedrooms > 0) {
      sql += ` AND bedroom_count >= $${i++}`;
      params.push(minBedrooms);
    }
    if (
      checkin &&
      checkout &&
      /^\d{4}-\d{2}-\d{2}$/.test(checkin) &&
      /^\d{4}-\d{2}-\d{2}$/.test(checkout)
    ) {
      sql += ` AND EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(availability) AS d
        WHERE d::date >= $${i}::date AND d::date <= $${i + 1}::date
      )`;
      params.push(checkin, checkout);
      i += 2;
    }
    if (!isNaN(swLat) && !isNaN(swLng) && !isNaN(neLat) && !isNaN(neLng)) {
      sql += ` AND latitude BETWEEN $${i} AND $${i + 1} AND longitude BETWEEN $${i + 2} AND $${i + 3}`;
      params.push(
        Math.min(swLat, neLat),
        Math.max(swLat, neLat),
        Math.min(swLng, neLng),
        Math.max(swLng, neLng)
      );
      i += 4;
    }

    const countSql = sql.replace(/SELECT \*/, "SELECT COUNT(*)::int AS count").split("ORDER BY")[0];
    const countResult = await query(countSql.trim(), params);
    const total = (countResult.rows[0] as { count: number })?.count ?? 0;

    sql += ` ORDER BY ${orderCol} DESC LIMIT $${i} OFFSET $${i + 1}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    const items = result.rows.map((r) => rowToListing(r as ListingRow));

    return {
      items,
      meta: { page, limit, total },
    };
  });

  // 详情（公开）
  app.get<{ Params: { id: string } }>("/listings/:id", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的房源 ID" });

    const result = await query("SELECT * FROM listings WHERE id = $1 AND status = 'active'", [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ error: "房源不存在" });
    }

    // 增加浏览数
    await query("UPDATE listings SET view_count = view_count + 1 WHERE id = $1", [id]);

    return rowToListing(result.rows[0] as ListingRow);
  });

  // 发布房源（需登录）
  app.post<{ Body: CreateListingBody }>(
    "/listings",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const b = req.body;

      if (!b.title?.trim()) return reply.code(400).send({ error: "标题必填" });
      if (!b.address?.trim()) return reply.code(400).send({ error: "地址必填" });
      if (!b.city?.trim()) return reply.code(400).send({ error: "城市必填" });
      const lat = parseFloat(String(b.latitude));
      const lng = parseFloat(String(b.longitude));
      if (isNaN(lat) || isNaN(lng)) return reply.code(400).send({ error: "经纬度必填且有效" });

      const amenities = Array.isArray(b.amenities) ? b.amenities : [];
      const imageUrls = Array.isArray(b.imageUrls) ? b.imageUrls : [];

      const insert = await query(
        `INSERT INTO listings (
          user_id, title, description, address, city, district,
          latitude, longitude, property_type, room_type,
          max_guests, bedroom_count, bed_count, bathroom_count,
          amenities, cover_image_url, image_urls, house_rules
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
        RETURNING *`,
        [
          userId,
          b.title.trim(),
          b.description?.trim() || null,
          b.address.trim(),
          b.city.trim(),
          b.district?.trim() || null,
          lat,
          lng,
          b.propertyType || null,
          b.roomType || null,
          b.maxGuests ?? 2,
          b.bedroomCount ?? 1,
          b.bedCount ?? 1,
          b.bathroomCount ?? 1,
          JSON.stringify(amenities),
          b.coverImageUrl || imageUrls[0] || null,
          JSON.stringify(imageUrls),
          b.houseRules?.trim() || null,
        ]
      );

      return rowToListing(insert.rows[0] as ListingRow);
    }
  );

  // 更新房源（仅房主）
  app.put<{ Params: { id: string }; Body: UpdateListingBody }>(
    "/listings/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效的房源 ID" });

      const check = await query("SELECT user_id FROM listings WHERE id = $1", [id]);
      if (check.rows.length === 0) return reply.code(404).send({ error: "房源不存在" });
      if ((check.rows[0] as { user_id: number }).user_id !== userId) {
        return reply.code(403).send({ error: "无权修改此房源" });
      }

      const b = req.body;
      const updates: string[] = [];
      const values: unknown[] = [];
      let i = 1;

      const fields: [keyof UpdateListingBody, string][] = [
        ["title", "title"],
        ["description", "description"],
        ["address", "address"],
        ["city", "city"],
        ["district", "district"],
        ["latitude", "latitude"],
        ["longitude", "longitude"],
        ["propertyType", "property_type"],
        ["roomType", "room_type"],
        ["maxGuests", "max_guests"],
        ["bedroomCount", "bedroom_count"],
        ["bedCount", "bed_count"],
        ["bathroomCount", "bathroom_count"],
        ["houseRules", "house_rules"],
        ["coverImageUrl", "cover_image_url"],
        ["isAvailable", "is_available"],
      ];

      for (const [key, col] of fields) {
        const v = b[key];
        if (v === undefined) continue;
        if (key === "amenities" || key === "imageUrls") continue;
        updates.push(`${col} = $${i++}`);
        values.push(v);
      }
      if (b.amenities !== undefined) {
        updates.push(`amenities = $${i++}`);
        values.push(JSON.stringify(Array.isArray(b.amenities) ? b.amenities : []));
      }
      if (b.imageUrls !== undefined) {
        updates.push(`image_urls = $${i++}`);
        values.push(JSON.stringify(Array.isArray(b.imageUrls) ? b.imageUrls : []));
      }

      if (updates.length === 0) {
        const r = await query("SELECT * FROM listings WHERE id = $1", [id]);
        return rowToListing(r.rows[0] as ListingRow);
      }

      updates.push("updated_at = CURRENT_TIMESTAMP");
      values.push(id);
      const result = await query(
        `UPDATE listings SET ${updates.join(", ")} WHERE id = $${i} RETURNING *`,
        values
      );
      return rowToListing(result.rows[0] as ListingRow);
    }
  );

  // 删除房源（软删：设为 inactive）
  app.delete<{ Params: { id: string } }>(
    "/listings/:id",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效的房源 ID" });

      const check = await query("SELECT user_id FROM listings WHERE id = $1", [id]);
      if (check.rows.length === 0) return reply.code(404).send({ error: "房源不存在" });
      if ((check.rows[0] as { user_id: number }).user_id !== userId) {
        return reply.code(403).send({ error: "无权删除此房源" });
      }

      await query("UPDATE listings SET status = 'inactive', is_available = false WHERE id = $1", [
        id,
      ]);
      return { success: true };
    }
  );

  // 获取可换日历
  app.get<{ Params: { id: string } }>("/listings/:id/calendar", async (req, reply) => {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return reply.code(400).send({ error: "无效的房源 ID" });

    const result = await query(
      "SELECT availability FROM listings WHERE id = $1 AND status = 'active'",
      [id]
    );
    if (result.rows.length === 0) return reply.code(404).send({ error: "房源不存在" });

    const row = result.rows[0] as { availability: unknown };
    let availability: string[] = [];
    if (Array.isArray(row.availability)) {
      availability = row.availability.filter((x) => typeof x === "string");
    } else if (typeof row.availability === "string") {
      try {
        const arr = JSON.parse(row.availability);
        availability = Array.isArray(arr) ? arr.filter((x: unknown) => typeof x === "string") : [];
      } catch {
        //
      }
    }

    return { availability };
  });

  // 更新可换日历（需登录，仅房主）
  app.put<{ Params: { id: string }; Body: UpdateCalendarBody }>(
    "/listings/:id/calendar",
    { onRequest: [app.authenticate] },
    async (req, reply) => {
      const userId = (req.user as { userId: number }).userId;
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) return reply.code(400).send({ error: "无效的房源 ID" });

      const check = await query("SELECT user_id FROM listings WHERE id = $1", [id]);
      if (check.rows.length === 0) return reply.code(404).send({ error: "房源不存在" });
      if ((check.rows[0] as { user_id: number }).user_id !== userId) {
        return reply.code(403).send({ error: "无权修改此房源的日历" });
      }

      const availability = Array.isArray(req.body.availability)
        ? req.body.availability.filter(
            (x) => typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x)
          )
        : [];

      await query(
        "UPDATE listings SET availability = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
        [JSON.stringify(availability), id]
      );

      const r = await query("SELECT availability FROM listings WHERE id = $1", [id]);
      const row = r.rows[0] as { availability: unknown };
      let arr: string[] = [];
      if (Array.isArray(row.availability))
        arr = row.availability.filter((x) => typeof x === "string");
      else if (typeof row.availability === "string") {
        try {
          const parsed = JSON.parse(row.availability);
          arr = Array.isArray(parsed) ? parsed.filter((x: unknown) => typeof x === "string") : [];
        } catch {
          //
        }
      }
      return { availability: arr };
    }
  );

  // 我的房源（需登录）
  app.get("/me/listings", { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = (req.user as { userId: number }).userId;
    const result = await query(
      "SELECT * FROM listings WHERE user_id = $1 ORDER BY updated_at DESC",
      [userId]
    );
    return {
      items: result.rows.map((r) => rowToListing(r as ListingRow)),
    };
  });
}
