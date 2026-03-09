-- 趣换居 listings 房源表
CREATE TABLE IF NOT EXISTS listings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    title VARCHAR(200) NOT NULL,
    description TEXT,

    -- 地理位置
    address TEXT NOT NULL,
    city VARCHAR(50) NOT NULL,
    district VARCHAR(50),
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,

    -- 房源属性
    property_type VARCHAR(50),           -- apartment, house, villa 等
    room_type VARCHAR(50),               -- entire_home, private_room, shared_room
    max_guests INTEGER NOT NULL DEFAULT 2,
    bedroom_count INTEGER NOT NULL DEFAULT 1,
    bed_count INTEGER NOT NULL DEFAULT 1,
    bathroom_count DECIMAL(3,1) DEFAULT 1,

    -- 设施（JSON 数组，如 ["wifi","kitchen","washer"]）
    amenities JSONB DEFAULT '[]',

    -- 图片（封面 + 图集）
    cover_image_url VARCHAR(500),
    image_urls JSONB DEFAULT '[]',

    -- 可用性
    is_available BOOLEAN DEFAULT TRUE,
    -- 可换日期：JSON 数组 ["2026-05-01","2026-05-02"] 或 日期范围 [{from,to}]
    availability JSONB DEFAULT '[]',

    -- 规则
    house_rules TEXT,

    -- 统计
    view_count INTEGER DEFAULT 0,

    -- 时间戳
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- 审核状态（MVP 默认 approved）
    status VARCHAR(20) DEFAULT 'active'  -- draft, active, inactive
);

CREATE INDEX IF NOT EXISTS idx_listings_user_id ON listings(user_id);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_listings_created_at ON listings(created_at DESC);
