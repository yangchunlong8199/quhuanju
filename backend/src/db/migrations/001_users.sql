-- 趣换居 users 表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    display_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    interest_tags JSONB DEFAULT '[]',
    trust_score DECIMAL(3,2) DEFAULT 5.0,
    review_count INTEGER DEFAULT 0,
    successful_swaps INTEGER DEFAULT 0,
    is_phone_verified BOOLEAN DEFAULT FALSE,
    is_realname_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_trust_score ON users(trust_score DESC);
