ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;
-- 开发环境：将第一个用户设为管理员（可选，生产需手动指定）
-- UPDATE users SET is_admin = true WHERE id = (SELECT id FROM users ORDER BY id LIMIT 1);
