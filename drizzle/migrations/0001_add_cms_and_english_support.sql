ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS site_content jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_en text;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS description_en text;

UPDATE public.categories SET name_en = CASE slug
  WHEN 'uzuklar' THEN 'Rings'
  WHEN 'brasletlar' THEN 'Bracelets'
  WHEN 'sirgalar' THEN 'Earrings'
  WHEN 'komplektlar' THEN 'Sets'
  WHEN 'zanjirlar' THEN 'Chains'
  WHEN 'sovga-qutilari' THEN 'Gift Boxes'
  ELSE name_uz
END WHERE name_en IS NULL;

UPDATE public.products SET name_en = CASE slug
  WHEN 'solitaire-925-uzuk' THEN 'Solitaire 925 Sterling Silver Ring'
  WHEN 'aurelia-oltin-rang-uzuk' THEN 'Aurelia Gold-Tone 925 Silver Ring'
  WHEN 'minimal-cuff-925-braslet' THEN 'Minimal 925 Sterling Silver Bracelet'
  WHEN 'sculptural-hoop-925-sirga' THEN 'Sculptural Hoop 925 Silver Earrings'
  WHEN 'samarkand-elegance-komplekt' THEN 'Samarkand Elegance 925 Silver Set'
  WHEN 'milano-snake-925-zanjir' THEN 'Milano Snake 925 Silver Chain'
  WHEN 'lumiere-gold-plated-braslet' THEN 'Lumière Gold-Plated 925 Bracelet'
  WHEN 'obsidian-velvet-sovga-qutisi' THEN 'Obsidian Velvet Luxury Gift Box'
  ELSE name_uz
END WHERE name_en IS NULL;
