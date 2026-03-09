CREATE TABLE IF NOT EXISTS events (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    event_type VARCHAR(50),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    venue_name VARCHAR(200),
    address TEXT,
    city VARCHAR(50),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    cover_image_url VARCHAR(500),
    view_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_events_city ON events(city);
CREATE INDEX IF NOT EXISTS idx_events_dates ON events(start_date, end_date);
