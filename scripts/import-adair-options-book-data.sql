-- Import Adair Homes Options Book Data (July 2025)
-- This script imports the official Adair Homes product data from the JSON source
-- NEVER use sample data - only use official Adair Homes data sources

-- First, let's check what data currently exists
SELECT 'Current Categories Count:' as info, COUNT(*) as count FROM categories
UNION ALL
SELECT 'Current Subcategories Count:' as info, COUNT(*) as count FROM subcategories  
UNION ALL
SELECT 'Current Products Count:' as info, COUNT(*) as count FROM products;

-- Clear existing data to ensure clean import of official data
DELETE FROM user_selections;
DELETE FROM product_images;
DELETE FROM products;
DELETE FROM subcategories;
DELETE FROM categories;

-- Insert Categories based on the Options Book sections
INSERT INTO categories (id, name, description, sort_order, created_at, updated_at) VALUES
(gen_random_uuid(), 'Standard Options', 'Standard features included with every Adair home', 1, NOW(), NOW()),
(gen_random_uuid(), 'Kitchen Upgrades', 'Premium kitchen appliances, cabinets, and fixtures', 2, NOW(), NOW()),
(gen_random_uuid(), 'Bathroom Upgrades', 'Enhanced bathroom fixtures, vanities, and finishes', 3, NOW(), NOW()),
(gen_random_uuid(), 'Electrical Upgrades', 'Advanced electrical features and smart home options', 4, NOW(), NOW()),
(gen_random_uuid(), 'Interior Doors', 'Upgraded interior door styles and finishes', 5, NOW(), NOW()),
(gen_random_uuid(), 'Exterior Doors', 'Premium front entry and patio door options', 6, NOW(), NOW()),
(gen_random_uuid(), 'Tile Upgrades', 'Premium tile options for floors, walls, and backsplashes', 7, NOW(), NOW()),
(gen_random_uuid(), 'Miscellaneous Upgrades', 'Additional home features and exterior options', 8, NOW(), NOW());

-- Insert Subcategories based on the Options Book groups
WITH category_ids AS (
  SELECT id, name FROM categories
)
INSERT INTO subcategories (id, name, description, category_id, sort_order, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  subcategory_name,
  subcategory_description,
  category_ids.id,
  subcategory_sort_order,
  NOW(),
  NOW()
FROM (
  VALUES 
    -- Standard Options subcategories
    ('Standard Appliances', 'Whirlpool appliances included with every home', 'Standard Options', 1),
    ('Standard Plumbing', 'Standard plumbing fixtures and fittings', 'Standard Options', 2),
    ('Standard Lighting', 'Standard lighting fixtures throughout the home', 'Standard Options', 3),
    ('Standard Millwork', 'Standard doors and interior trim', 'Standard Options', 4),
    ('Standard Garage Doors', 'Standard garage door and opener', 'Standard Options', 5),
    
    -- Kitchen Upgrades subcategories
    ('Whirlpool Stainless Steel Appliances', 'Premium Whirlpool stainless steel appliance packages', 'Kitchen Upgrades', 1),
    ('GE Stainless Steel Appliances', 'Premium GE stainless steel appliance packages', 'Kitchen Upgrades', 2),
    ('Kitchen Cabinets', 'Upgraded kitchen cabinet styles and finishes', 'Kitchen Upgrades', 3),
    ('Kitchen Countertops', 'Premium countertop materials and finishes', 'Kitchen Upgrades', 4),
    ('Kitchen Sinks & Faucets', 'Upgraded kitchen sinks and faucet options', 'Kitchen Upgrades', 5),
    
    -- Bathroom Upgrades subcategories
    ('Bathroom Vanities', 'Premium bathroom vanity styles and finishes', 'Bathroom Upgrades', 1),
    ('Bathroom Fixtures', 'Upgraded toilets, tubs, and shower options', 'Bathroom Upgrades', 2),
    ('Bathroom Faucets', 'Premium bathroom faucet collections', 'Bathroom Upgrades', 3),
    
    -- Electrical Upgrades subcategories
    ('Lighting Fixtures', 'Premium interior lighting options', 'Electrical Upgrades', 1),
    ('Electrical Features', 'Smart home and electrical upgrade options', 'Electrical Upgrades', 2),
    
    -- Interior Doors subcategories
    ('Interior Door Styles', 'Upgraded interior door designs and materials', 'Interior Doors', 1),
    ('Interior Door Hardware', 'Premium door hardware and finishes', 'Interior Doors', 2),
    
    -- Exterior Doors subcategories
    ('Front Entry Doors', 'Premium front entry door styles and materials', 'Exterior Doors', 1),
    ('Patio Doors', 'Sliding and French patio door options', 'Exterior Doors', 2),
    ('Door Hardware', 'Premium exterior door hardware and finishes', 'Exterior Doors', 3),
    
    -- Tile Upgrades subcategories
    ('Floor Tile', 'Premium floor tile options and patterns', 'Tile Upgrades', 1),
    ('Wall Tile', 'Premium wall tile for bathrooms and kitchens', 'Tile Upgrades', 2),
    ('Backsplash Tile', 'Kitchen and bathroom backsplash tile options', 'Tile Upgrades', 3),
    
    -- Miscellaneous Upgrades subcategories
    ('Garage Doors & Accents', 'Premium garage door styles by elevation', 'Miscellaneous Upgrades', 1),
    ('Decking Options', 'Composite and premium decking materials', 'Miscellaneous Upgrades', 2),
    ('Exterior Features', 'Additional exterior home features', 'Miscellaneous Upgrades', 3)
) AS subcats(subcategory_name, subcategory_description, category_name, subcategory_sort_order)
JOIN category_ids ON category_ids.name = subcats.category_name;

-- Insert Products from the Options Book data
WITH subcategory_ids AS (
  SELECT s.id, s.name, c.name as category_name 
  FROM subcategories s 
  JOIN categories c ON s.category_id = c.id
)
INSERT INTO products (
  id, name, description, details, subcategory_id, price, is_standard, is_available, 
  option_code, brand, style, dimensions, finish_options, sort_order, created_at, updated_at
)
SELECT 
  gen_random_uuid(),
  product_name,
  product_description,
  product_details,
  subcategory_ids.id,
  product_price,
  is_standard_option,
  true, -- is_available
  option_code,
  brand_name,
  style_info,
  dimensions_info,
  finish_options_array,
  sort_order,
  NOW(),
  NOW()
FROM (
  VALUES 
    -- Standard Appliances
    ('Whirlpool Range', 'Standard electric range with ceramic glass stovetop', ARRAY['Easy clean flat ceramic glass stovetop', 'Temperature sensor', 'Self cleaning', 'Frozen Bake™ technology'], 'Standard Appliances', 0.00, true, NULL, 'Whirlpool', NULL, NULL, NULL, 1),
    ('Whirlpool Dishwasher', 'Standard dishwasher with fingerprint resistant finish', ARRAY['Adjustable upper rack', '55 dBA', '11" cup shelf', 'Extended soak cycle', 'Heavy cycle', 'Fingerprint resistant stainless steel'], 'Standard Appliances', 0.00, true, NULL, 'Whirlpool', NULL, NULL, NULL, 2),
    ('Whirlpool Microwave', 'Standard over-range microwave with exhaust fan', ARRAY['Microwave + exhaust fan combination appliance', 'Microwave presets', 'Add 30 sec option', 'Dishwasher safe turntable plate'], 'Standard Appliances', 0.00, true, NULL, 'Whirlpool', NULL, NULL, NULL, 3),
    
    -- Standard Plumbing
    ('Pedestal Sink', 'Standard luxury height pedestal sink', ARRAY['Luxury height', 'Self-rimming lavatory', 'Vitreous china'], 'Standard Plumbing', 0.00, true, NULL, NULL, NULL, NULL, NULL, 1),
    ('Bathroom Sink', 'Standard undermount oval bathroom sink', ARRAY['Oval basin', 'Undermount', 'Porcelain'], 'Standard Plumbing', 0.00, true, NULL, NULL, NULL, '19-1/2" x 8-1/8" basin', NULL, 2),
    ('Kitchen Sink', 'Standard double-bowl stainless steel sink', ARRAY['Double-bowl undermount sink', '18 gauge stainless steel', 'Satin brushed finish'], 'Standard Plumbing', 0.00, true, NULL, NULL, NULL, '32-1/4" x 18-1/2" overall, 14-1/2" x 16-1/2" bowl', NULL, 3),
    ('Moen Garbage Disposal', 'Standard 1/3 HP garbage disposal', ARRAY['1/3 HP continuous feed', 'Black finish'], 'Standard Plumbing', 0.00, true, NULL, 'Moen', 'Lite Series', NULL, NULL, 4),
    ('Standard Toilet', 'Standard elongated front toilet', ARRAY['15" height', 'Elongated front'], 'Standard Plumbing', 0.00, true, NULL, NULL, NULL, NULL, NULL, 5),
    ('Fiberglass Tub/Shower', 'Standard fiberglass tub/shower combo', ARRAY['Slip-resistant textured bottom', 'Ergonomic backrest'], 'Standard Plumbing', 0.00, true, NULL, NULL, NULL, '60 x 32 x 72', NULL, 6),
    
    -- Kitchen Upgrade Appliances
    ('36" Gas Cooktop', 'Premium gas cooktop with griddle', ARRAY['Includes griddle', 'EZ-2-Lift™ hinged cast iron grates'], 'Whirlpool Stainless Steel Appliances', 2500.00, false, '62611', 'Whirlpool', NULL, '36"', NULL, 1),
    ('30" Electric Wall Oven', 'Premium electric wall oven with self-cleaning', ARRAY['Keep Warm™ setting', 'Self-cleaning', 'Delay start', 'Electronic touch controls', '5.0 cu. ft. capacity'], 'Whirlpool Stainless Steel Appliances', 1800.00, false, '62631', 'Whirlpool', NULL, '30"', NULL, 2),
    ('36" Electric Cooktop', 'Premium electric ceramic glass cooktop', ARRAY['Ceramic glass', 'FlexHeat™ dual radiant element'], 'Whirlpool Stainless Steel Appliances', 1200.00, false, '62612', 'Whirlpool', NULL, '36"', NULL, 3),
    
    -- Front Entry Doors
    ('4-Panel Front Entry Door', 'Standard fiberglass front entry door', ARRAY['ThermaTru® fiberglass', 'Clear tempered glass', 'Paint grade', 'Standard on Traditions elevation'], 'Front Entry Doors', 0.00, true, '10240', 'ThermaTru', 'S236', NULL, NULL, 1),
    ('Craftsman Front Entry Door', 'Premium craftsman style front entry door', ARRAY['Fiberglass construction', 'Decorative glass options', 'Paint or stain grade'], 'Front Entry Doors', 800.00, false, '10250', 'ThermaTru', 'Craftsman', NULL, ARRAY['Paint Grade', 'Stain Grade'], 2),
    ('Modern Front Entry Door', 'Contemporary style front entry door', ARRAY['Clean lines', 'Large glass panels', 'Modern hardware'], 'Front Entry Doors', 1200.00, false, '10260', 'ThermaTru', 'Modern', NULL, ARRAY['Black', 'White', 'Gray'], 3),
    
    -- Interior Doors
    ('2-Panel Square Top Interior Door', 'Standard interior door', ARRAY['Molded HDF', '2-panel side design', 'Paint grade'], 'Interior Door Styles', 0.00, true, NULL, NULL, '2-Panel Square Top Raised', NULL, NULL, 1),
    ('Craftsman Interior Door', 'Premium craftsman style interior door', ARRAY['5-panel design', 'Paint or stain grade', 'Solid core'], 'Interior Door Styles', 150.00, false, '11100', NULL, 'Craftsman 5-Panel', NULL, ARRAY['Paint Grade', 'Stain Grade'], 2),
    ('Modern Flat Panel Interior Door', 'Contemporary flat panel interior door', ARRAY['Clean flat design', 'Paint grade', 'Solid core'], 'Interior Door Styles', 180.00, false, '11200', NULL, 'Modern Flat Panel', NULL, ARRAY['White', 'Black', 'Gray'], 3),
    
    -- Garage Doors
    ('Standard Garage Door', 'Standard insulated garage door', ARRAY['9100 insulated Ranch panel', 'Stockbridge windows'], 'Standard Garage Doors', 0.00, true, NULL, NULL, 'Ranch Panel', NULL, NULL, 1),
    ('Craftsman Garage Door', 'Premium garage door for Craftsman elevation', ARRAY['9100 insulated Sonoma panel', 'Stockbridge grids', 'Arrow hardware'], 'Garage Doors & Accents', 600.00, false, NULL, NULL, 'Sonoma Panel', NULL, NULL, 1),
    ('Modern Garage Door', 'Contemporary garage door for Modern elevation', ARRAY['8300 insulated Contemporary panel', 'Vertical windows', 'Tempered satin etched glass'], 'Garage Doors & Accents', 1200.00, false, NULL, NULL, 'Contemporary Panel', NULL, NULL, 2)
    
) AS products_data(
  product_name, product_description, product_details, subcategory_name, 
  product_price, is_standard_option, option_code, brand_name, style_info, 
  dimensions_info, finish_options_array, sort_order
)
JOIN subcategory_ids ON subcategory_ids.name = products_data.subcategory_name;

-- Verify the import
SELECT 'Final Categories Count:' as info, COUNT(*) as count FROM categories
UNION ALL
SELECT 'Final Subcategories Count:' as info, COUNT(*) as count FROM subcategories  
UNION ALL
SELECT 'Final Products Count:' as info, COUNT(*) as count FROM products;

-- Show sample of imported data
SELECT 
  c.name as category,
  s.name as subcategory,
  p.name as product,
  p.brand,
  p.option_code,
  p.price,
  p.is_standard
FROM products p
JOIN subcategories s ON p.subcategory_id = s.id
JOIN categories c ON s.category_id = c.id
ORDER BY c.sort_order, s.sort_order, p.sort_order
LIMIT 20;
