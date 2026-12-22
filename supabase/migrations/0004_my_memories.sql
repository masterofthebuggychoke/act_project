-- Demo content made from the owner's own photos (file names = titles, EXIF = dates).
-- Photos live in /public. Safe to re-run: existing rows are skipped.

insert into public.memories (id, title, memory_date, place, category, photos) values
  ('62912a1c-1c98-5351-ac6c-47d46391fda7', '엄마, 수진이랑', '2025-06-21', '', 'Family', array['/memories/m08.jpg']),
  ('96012649-e9ce-582a-b1c8-1043b829f673', '다카마쓰에서', '2025-08-03', '다카마쓰', 'Travel', array['/memories/m03.jpg', '/memories/m04.jpg']),
  ('ed8531bc-dfcd-5b12-a000-03dc21a7441b', '엄마랑 수진이랑 푸꾸옥에서', '2025-08-17', '푸꾸옥', 'Family', array['/memories/m09.jpg']),
  ('67714c72-5ca8-592f-bd66-8ac5df3e9a2b', '2025년 비행체 경진대회', '2025-08-30', '', 'Achievements', array['/memories/m01.jpg']),
  ('0847b1d7-3b72-5456-808a-a8239e6fbb08', '창의학점제', '2025-09-29', '', 'University', array['/memories/m11.jpg']),
  ('db04a544-7e31-5e91-96a2-182459ca09c0', '태영이랑 영종도 가면서 들린 아라뱃길', '2025-10-02', '아라뱃길', 'Friends', array['/memories/m12.jpg']),
  ('efae96f9-e7b0-5203-b7b9-bd942bb82f34', '태영이랑 영종도에서', '2025-10-02', '영종도', 'Friends', array['/memories/m13.jpg']),
  ('b899837e-0a09-5511-a8f1-5ed971c08cd0', '애들이랑 오사카에서 (진규, 동하)', '2025-12-31', '오사카', 'Travel', array['/memories/m07.jpg']),
  ('467b72bc-0ab4-5f14-9ebc-9470ee0ea7e0', '금당도 고양이', '2026-02-18', '금당도', 'Travel', array['/memories/m02.jpg']),
  ('da584bc4-a123-56c1-a27b-c23adcc3b29c', '승찬, 현우랑 스크린 야구', '2026-07-01', '', 'Friends', array['/memories/m05.jpg']),
  ('cc62cfb1-1aa4-563f-b874-9bc4e48c8adc', '현우, 승용, 승찬, 동현 수원에서 너무 재밌게 놀았다', '2026-07-25', '수원', 'Friends', array['/memories/m14.jpg']),
  ('9680c2ad-b245-5b42-83d9-3626d07f4266', '승찬이와 밥 먹고 PC방에서 게임 중', '2026-10-30', '', 'Friends', array['/memories/m06.jpg']),
  ('fa35e872-0387-5bc0-8760-aefacc269b00', '예원이 생일 축하', null, '', 'Friends', array['/memories/m10.jpg'])
on conflict (id) do nothing;

-- Demo: let visitors read Life Compass, Life Manual and Nostalgia without logging in.
-- (Time Capsule always stays private.) Change back anytime in 관리 → 공개 범위.
update public.site_settings
   set visibility = visibility || '{"compass": true, "manual": true, "nostalgia": true}'::jsonb
 where id = 1;
