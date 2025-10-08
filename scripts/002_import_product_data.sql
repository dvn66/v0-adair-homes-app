-- Import categories from Adair Options Book
INSERT INTO categories (name, description, sort_order) VALUES
  ('Standard Options', 'Standard included options for all homes', 1),
  ('Kitchen Upgrades', 'Premium kitchen appliances and fixtures', 2),
  ('Bathroom Upgrades', 'Enhanced bathroom fixtures and fittings', 3),
  ('Electrical Upgrades', 'Lighting and electrical enhancements', 4),
  ('Interior Doors', 'Interior door styles and hardware', 5),
  ('Exterior Doors', 'Entry and patio door options', 6),
  ('Tile Upgrades', 'Tile patterns and installation options', 7),
  ('Miscellaneous', 'Additional home upgrade options', 8)
ON CONFLICT (name) DO NOTHING;

-- Get category IDs for reference
DO $$
DECLARE
  standard_cat_id UUID;
  kitchen_cat_id UUID;
  bathroom_cat_id UUID;
  electrical_cat_id UUID;
  interior_doors_cat_id UUID;
  exterior_doors_cat_id UUID;
  tile_cat_id UUID;
  misc_cat_id UUID;
BEGIN
  SELECT id INTO standard_cat_id FROM categories WHERE name = 'Standard Options';
  SELECT id INTO kitchen_cat_id FROM categories WHERE name = 'Kitchen Upgrades';
  SELECT id INTO bathroom_cat_id FROM categories WHERE name = 'Bathroom Upgrades';
  SELECT id INTO electrical_cat_id FROM categories WHERE name = 'Electrical Upgrades';
  SELECT id INTO interior_doors_cat_id FROM categories WHERE name = 'Interior Doors';
  SELECT id INTO exterior_doors_cat_id FROM categories WHERE name = 'Exterior Doors';
  SELECT id INTO tile_cat_id FROM categories WHERE name = 'Tile Upgrades';
  SELECT id INTO misc_cat_id FROM categories WHERE name = 'Miscellaneous';

  -- Insert subcategories
  INSERT INTO subcategories (category_id, name, sort_order) VALUES
    -- Standard Options subcategories
    (standard_cat_id, 'Standard Appliances', 1),
    (standard_cat_id, 'Standard Plumbing', 2),
    (standard_cat_id, 'Standard Lighting', 3),
    (standard_cat_id, 'Standard Millwork', 4),
    (standard_cat_id, 'Standard Garage Doors', 5),
    
    -- Kitchen Upgrades subcategories
    (kitchen_cat_id, 'Whirlpool Appliances', 1),
    (kitchen_cat_id, 'KitchenAid Appliances', 2),
    (kitchen_cat_id, 'Kitchen Plumbing', 3),
    
    -- Bathroom Upgrades subcategories
    (bathroom_cat_id, 'Modern Bathroom Style', 1),
    (bathroom_cat_id, 'Traditional Bathroom Style', 2),
    (bathroom_cat_id, 'Bathroom Sinks', 3),
    (bathroom_cat_id, 'Shower Options', 4),
    (bathroom_cat_id, 'Bathtub & Toilet', 5),
    (bathroom_cat_id, 'Freestanding Tub Fillers', 6),
    (bathroom_cat_id, 'Utility Sinks', 7),
    
    -- Electrical Upgrades subcategories
    (electrical_cat_id, 'Contemporary Lighting', 1),
    (electrical_cat_id, 'Modern Farm Lighting', 2),
    (electrical_cat_id, 'Mid-Century Modern Lighting', 3),
    (electrical_cat_id, 'Ceiling Fans', 4),
    (electrical_cat_id, 'Exterior Lighting', 5),
    (electrical_cat_id, 'Miscellaneous Electrical', 6),
    
    -- Interior Doors subcategories
    (interior_doors_cat_id, 'Interior Door Slabs', 1),
    (interior_doors_cat_id, 'Mushroom Knob Hardware', 2),
    (interior_doors_cat_id, 'Lever Hardware', 3),
    (interior_doors_cat_id, 'Black Lever Hardware', 4),
    (interior_doors_cat_id, 'Pocket Door Hardware', 5),
    (interior_doors_cat_id, 'Millwork Upgrades', 6),
    (interior_doors_cat_id, 'Open Rail Program', 7),
    
    -- Exterior Doors subcategories
    (exterior_doors_cat_id, 'Paint Grade Fiberglass Entry', 1),
    (exterior_doors_cat_id, 'Stained Fiberglass Fiber-Classic', 2),
    (exterior_doors_cat_id, 'Stained Fiberglass Classic-Craft', 3),
    (exterior_doors_cat_id, 'Patio Doors', 4),
    (exterior_doors_cat_id, 'Entry Door Hardware', 5),
    
    -- Tile Upgrades subcategories
    (tile_cat_id, 'Tub Tile Patterns', 1),
    (tile_cat_id, 'Shower Tile Layout', 2),
    (tile_cat_id, 'Kitchen Backsplash', 3),
    
    -- Miscellaneous subcategories
    (misc_cat_id, 'Garage Doors & Accents', 1),
    (misc_cat_id, 'Decking', 2),
    (misc_cat_id, 'Patios', 3),
    (misc_cat_id, 'Fireplace Options', 4)
  ON CONFLICT (category_id, name) DO NOTHING;
END $$;
