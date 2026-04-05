UPDATE t_category
SET is_system = 1, icon = '🧋', color = '#FF6B6B', sort_order = 6
WHERE user_id = 1 AND parent_id = 1 AND name = '奶茶';

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '早餐', '🍞', '#FF6B6B', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '早餐');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '午餐', '🍱', '#FF6B6B', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '午餐');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '晚餐', '🍲', '#FF6B6B', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '晚餐');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '零食', '🍪', '#FF6B6B', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '零食');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '咖啡', '☕', '#FF6B6B', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '咖啡');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 1, '买菜', '🥬', '#FF6B6B', 'expense', 1, 7 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 1 AND name = '买菜');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '公交', '🚌', '#4D96FF', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '公交');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '地铁', '🚇', '#4D96FF', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '地铁');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '打车', '🚕', '#4D96FF', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '打车');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '加油', '⛽', '#4D96FF', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '加油');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '停车', '🅿️', '#4D96FF', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '停车');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 2, '高铁', '🚄', '#4D96FF', 'expense', 1, 6 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 2 AND name = '高铁');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '日用', '🧻', '#FFD93D', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '日用');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '服饰', '👕', '#FFD93D', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '服饰');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '数码', '💻', '#FFD93D', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '数码');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '家居', '🪑', '#FFD93D', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '家居');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '美妆', '💄', '#FFD93D', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '美妆');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 3, '书影音', '📚', '#FFD93D', 'expense', 1, 6 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 3 AND name = '书影音');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, '运动', '⚽', '#6BCB77', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = '运动');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, '电影', '🎬', '#6BCB77', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = '电影');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, '游戏', '🎮', '#6BCB77', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = '游戏');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, 'KTV', '🎤', '#6BCB77', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = 'KTV');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, '旅行', '✈️', '#6BCB77', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = '旅行');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 4, '聚会', '🥳', '#6BCB77', 'expense', 1, 6 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 4 AND name = '聚会');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 5, '药品', '💊', '#F472B6', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 5 AND name = '药品');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 5, '挂号', '🏥', '#F472B6', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 5 AND name = '挂号');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 5, '检查', '🧪', '#F472B6', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 5 AND name = '检查');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 5, '保健', '🩺', '#F472B6', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 5 AND name = '保健');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '水费', '💧', '#47B5FF', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '水费');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '电费', '⚡', '#47B5FF', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '电费');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '燃气', '🔥', '#47B5FF', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '燃气');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '网费', '📶', '#47B5FF', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '网费');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '房租', '🏠', '#47B5FF', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '房租');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 6, '物业', '🧹', '#47B5FF', 'expense', 1, 6 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 6 AND name = '物业');

INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 7, '礼物', '🎁', '#94A3B8', 'expense', 1, 1 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 7 AND name = '礼物');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 7, '人情', '🧧', '#94A3B8', 'expense', 1, 2 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 7 AND name = '人情');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 7, '宠物', '🐶', '#94A3B8', 'expense', 1, 3 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 7 AND name = '宠物');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 7, '学习', '📝', '#94A3B8', 'expense', 1, 4 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 7 AND name = '学习');
INSERT INTO t_category (user_id, parent_id, name, icon, color, type, is_system, sort_order)
SELECT 1, 7, '维修', '🔧', '#94A3B8', 'expense', 1, 5 FROM dual
WHERE NOT EXISTS (SELECT 1 FROM t_category WHERE user_id = 1 AND parent_id = 7 AND name = '维修');
