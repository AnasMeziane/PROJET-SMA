-- ============================================================
-- Migration: Add marketplace columns to product table
-- Run this on your existing smart_agriculture database
-- ============================================================
USE smart_agriculture;

ALTER TABLE product
  ADD COLUMN IF NOT EXISTS image_path VARCHAR(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS unit VARCHAR(50) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS location VARCHAR(150) DEFAULT NULL;

-- Update existing products with category/unit/location data
UPDATE product SET category = 'vegetables', unit = 'kg', location = 'Marrakech' WHERE id = 1;
UPDATE product SET category = 'herbs',      unit = 'litre', location = 'Marrakech' WHERE id = 2;
UPDATE product SET category = 'grains',     unit = 'kg', location = 'Fès'       WHERE id = 3;
UPDATE product SET category = 'herbs',      unit = 'kg', location = 'Fès'       WHERE id = 4;
UPDATE product SET category = 'fruits',     unit = 'kg', location = 'Agadir'    WHERE id = 5;
UPDATE product SET category = 'fruits',     unit = 'kg', location = 'Agadir'    WHERE id = 6;
UPDATE product SET category = 'vegetables', unit = 'kg', location = 'Marrakech' WHERE id = 7;
UPDATE product SET category = 'grains',     unit = 'kg', location = 'Fès'       WHERE id = 8;
UPDATE product SET category = 'herbs',      unit = 'g',  location = 'Taliouine' WHERE id = 9;
UPDATE product SET category = 'vegetables', unit = 'kg', location = 'Marrakech' WHERE id = 10;
