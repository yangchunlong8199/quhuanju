INSERT INTO events (title, description, event_type, start_date, end_date, venue_name, city)
SELECT '北京草莓音乐节', '年度音乐盛会', 'music_festival', '2026-05-01'::date, '2026-05-03'::date, '北京世园公园', '北京'
WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1);
INSERT INTO events (title, description, event_type, start_date, end_date, venue_name, city)
SELECT '上海国际马拉松', '城市马拉松赛事', 'sports_event', '2026-11-15'::date, '2026-11-15'::date, '外滩', '上海'
WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1);
INSERT INTO events (title, description, event_type, start_date, end_date, venue_name, city)
SELECT '杭州西湖音乐节', '西湖畔的音乐派对', 'music_festival', '2026-06-10'::date, '2026-06-12'::date, '西湖景区', '杭州'
WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1);
INSERT INTO events (title, description, event_type, start_date, end_date, venue_name, city)
SELECT '成都大熊猫文化周', '熊猫主题文化活动', 'exhibition', '2026-07-01'::date, '2026-07-07'::date, '成都大熊猫基地', '成都'
WHERE NOT EXISTS (SELECT 1 FROM events LIMIT 1);
