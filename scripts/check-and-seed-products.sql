-- Check current data
SELECT 
  c.name as category_name,
  sc.name as subcategory_name,
  COUNT(p.id) as product_count
FROM categories c
LEFT JOIN subcategories sc ON c.id = sc.category_id
LEFT JOIN products p ON sc.id = p.subcategory_id
GROUP BY c.id, c.name, sc.id, sc.name
ORDER BY c.sort_order, sc.sort_order;

-- Insert sample products for Exterior Doors category
INSERT INTO products (
  id,
  name,
  description,
  subcategory_id,
  price,
  is_standard,
  is_available,
  sort_order,
  option_code,
  brand,
  style,
  dimensions,
  finish_options
) VALUES 
-- Assuming there's an "Exterior Doors" subcategory, we'll need to get its ID
-- Front Entry Doors
(gen_random_uuid(), 'Classic Panel Entry Door', 'Traditional 6-panel fiberglass entry door with decorative glass insert', 
 (SELECT id FROM subcategories WHERE name ILIKE '%entry%' OR name ILIKE '%front%' OR name ILIKE '%exterior%' LIMIT 1),
 1299.00, true, true, 1, 'ED-001', 'Therma-Tru', 'Classic', '36" x 80"', ARRAY['White', 'Mahogany', 'Oak', 'Black']),

(gen_random_uuid(), 'Modern Steel Entry Door', 'Contemporary steel entry door with sidelights and transom', 
 (SELECT id FROM subcategories WHERE name ILIKE '%entry%' OR name ILIKE '%front%' OR name ILIKE '%exterior%' LIMIT 1),
 1899.00, false, true, 2, 'ED-002', 'Jeld-Wen', 'Modern', '42" x 80"', ARRAY['Black', 'White', 'Bronze']),

(gen_random_uuid(), 'Craftsman Style Entry Door', 'Solid wood craftsman entry door with beveled glass', 
 (SELECT id FROM subcategories WHERE name ILIKE '%entry%' OR name ILIKE '%front%' OR name ILIKE '%exterior%' LIMIT 1),
 2299.00, false, true, 3, 'ED-003', 'Simpson', 'Craftsman', '36" x 80"', ARRAY['Natural Oak', 'Mahogany', 'Cherry']),

-- Patio Doors
(gen_random_uuid(), 'Sliding Patio Door', 'Energy-efficient vinyl sliding patio door with low-E glass', 
 (SELECT id FROM subcategories WHERE name ILIKE '%patio%' OR name ILIKE '%sliding%' LIMIT 1),
 899.00, true, true, 4, 'PD-001', 'Andersen', 'Contemporary', '72" x 80"', ARRAY['White', 'Tan', 'Bronze']),

(gen_random_uuid(), 'French Patio Doors', 'Hinged French doors with grilles and energy-efficient glass', 
 (SELECT id FROM subcategories WHERE name ILIKE '%patio%' OR name ILIKE '%french%' LIMIT 1),
 1599.00, false, true, 5, 'PD-002', 'Pella', 'Traditional', '72" x 80"', ARRAY['White', 'Wood Grain', 'Black']);

-- Add sample products for other common empty categories
-- Windows
INSERT INTO products (
  id, name, description, subcategory_id, price, is_standard, is_available, sort_order, option_code, brand, style, dimensions, finish_options
) VALUES 
(gen_random_uuid(), 'Double Hung Window', 'Energy-efficient double hung window with tilt-in sashes', 
 (SELECT id FROM subcategories WHERE name ILIKE '%window%' OR name ILIKE '%hung%' LIMIT 1),
 399.00, true, true, 1, 'W-001', 'Andersen', 'Traditional', '30" x 48"', ARRAY['White', 'Tan', 'Bronze']),

(gen_random_uuid(), 'Casement Window', 'Crank-out casement window with multi-point locking', 
 (SELECT id FROM subcategories WHERE name ILIKE '%window%' OR name ILIKE '%casement%' LIMIT 1),
 459.00, false, true, 2, 'W-002', 'Pella', 'Contemporary', '24" x 36"', ARRAY['White', 'Black', 'Wood Grain']);

-- Flooring
INSERT INTO products (
  id, name, description, subcategory_id, price, is_standard, is_available, sort_order, option_code, brand, style, dimensions, finish_options
) VALUES 
(gen_random_uuid(), 'Luxury Vinyl Plank', 'Waterproof luxury vinyl plank flooring with attached underlayment', 
 (SELECT id FROM subcategories WHERE name ILIKE '%vinyl%' OR name ILIKE '%flooring%' LIMIT 1),
 4.99, true, true, 1, 'F-001', 'Shaw', 'Contemporary', '7" x 48"', ARRAY['Oak', 'Maple', 'Hickory', 'Gray']),

(gen_random_uuid(), 'Engineered Hardwood', 'Pre-finished engineered hardwood flooring', 
 (SELECT id FROM subcategories WHERE name ILIKE '%hardwood%' OR name ILIKE '%wood%' LIMIT 1),
 8.99, false, true, 2, 'F-002', 'Bruce', 'Traditional', '5" x 48"', ARRAY['Natural Oak', 'Mahogany', 'Cherry', 'Walnut']);

-- Cabinets
INSERT INTO products (
  id, name, description, subcategory_id, price, is_standard, is_available, sort_order, option_code, brand, style, dimensions, finish_options
) VALUES 
(gen_random_uuid(), 'Shaker Base Cabinet', 'Solid wood shaker style base cabinet with soft-close drawers', 
 (SELECT id FROM subcategories WHERE name ILIKE '%cabinet%' OR name ILIKE '%kitchen%' LIMIT 1),
 299.00, true, true, 1, 'C-001', 'KraftMaid', 'Shaker', '24" W x 34.5" H', ARRAY['White', 'Natural', 'Espresso', 'Gray']),

(gen_random_uuid(), 'Wall Cabinet with Glass Doors', 'Upper wall cabinet with tempered glass doors and adjustable shelves', 
 (SELECT id FROM subcategories WHERE name ILIKE '%cabinet%' OR name ILIKE '%wall%' LIMIT 1),
 199.00, false, true, 2, 'C-002', 'Merillat', 'Traditional', '30" W x 30" H', ARRAY['White', 'Cherry', 'Maple']);
