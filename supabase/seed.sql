-- Seed data for local development / fresh environment bootstrap (supabase db reset)

INSERT INTO public.site_profile (id, name, category, description, history, address, whatsapp)
VALUES (
  'e0b17e51-eb75-4485-842f-c420819a9fcf',
  'Taman Tuk Sewu',
  'Wisata Pemandian Alam dan Kolam Renang Keluarga',
  'Taman Tuk Sewu merupakan destinasi wisata pemandian alam dan kolam renang keluarga di Desa Susukan, Kecamatan Sumbang, Kabupaten Banyumas.',
  'Awalnya kawasan ini merupakan mata air alami yang dimanfaatkan warga. Sekitar tahun 2023, kawasan mulai dikembangkan menjadi destinasi wisata keluarga.',
  'Dusun Lembuayu RT 01 RW 03, Desa Susukan, Kecamatan Sumbang, Kabupaten Banyumas, Jawa Tengah 53183',
  '085101609200'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.facilities (id, name, description, image_url, display_order, is_active)
VALUES
  ('f7e5a75e-3127-4cea-89dc-b49d19f0e216', 'Kolam Renang Mata Air', NULL, NULL, 1, true),
  ('b2f74554-251e-43a4-b771-26c8843420d5', 'Ember Tumpah', NULL, NULL, 2, true),
  ('f386dfbc-7a62-4b2b-bde4-0372ad3391c5', 'Area Bermain Anak', NULL, NULL, 3, true),
  ('449714e5-56f8-44f9-8479-e93aef280840', 'Les Renang', NULL, NULL, 4, true),
  ('5e07651d-372a-450f-8f6e-971c551808ab', 'Toilet', NULL, NULL, 5, true),
  ('452f5321-af43-48a3-9cde-72290aadf3fc', 'Kantin', NULL, NULL, 6, true),
  ('5f621170-d765-4aba-bb67-77a3bb5938f0', 'Area Parkir', NULL, NULL, 7, true),
  ('45ca935d-336d-4ee3-a544-994726f3750f', 'Aula Acara', NULL, NULL, 8, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ticket_prices (id, label, price, description, is_active)
VALUES
  ('1bd6dd1f-4ed5-4749-9fe2-47cf048bef71', 'Usia 10 tahun ke atas', 15000.00, 'Harga tiket masuk', true),
  ('1a4a74a2-5c21-4756-8e81-0e1592dffe01', 'Usia 10 tahun ke bawah', 10000.00, 'Harga tiket masuk', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.operating_hours (id, day_of_week, open_time, close_time, is_open)
VALUES
  ('90e98cc3-e9c7-4266-9f0e-e90654a786cb', 0, '07:00:00', '17:00:00', true),
  ('789ad615-0c77-477d-8772-6e30d0376a25', 1, '07:00:00', '17:00:00', true),
  ('fc8f0026-5d91-4fe1-9d21-cdacfc4e9e4a', 2, '07:00:00', '17:00:00', true),
  ('6580e7aa-ad72-45cb-994b-227f14feda27', 3, '07:00:00', '17:00:00', true),
  ('6675dfa3-da19-4832-9c1b-7f75df167d26', 4, '07:00:00', '17:00:00', true),
  ('78e58ea8-851c-47ef-9356-bb4f334c1a81', 5, '07:00:00', '17:00:00', true),
  ('7352537f-09c2-4066-a67d-c38e06308d20', 6, '07:00:00', '17:00:00', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.social_links (id, platform, username, url)
VALUES
  ('c5f43583-eaf3-40b9-a6d7-63c2cfcfee13', 'Instagram', '@tamantuksewu_', 'https://www.instagram.com/tamantuksewu_/'),
  ('fdc48893-df76-42f0-af95-6840ecf15a8a', 'TikTok', '@taman_tuk_sewu', 'https://www.tiktok.com/@taman_tuk_sewu'),
  ('9124b8a8-22a4-4c8a-885b-3a64b2eccfe6', 'WhatsApp', '0851-0160-9200', 'https://wa.me/6285101609200')
ON CONFLICT (id) DO NOTHING;
