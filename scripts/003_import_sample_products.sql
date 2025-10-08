-- Import sample products from Standard Appliances subcategory
DO $$
DECLARE
  subcategory_id UUID;
BEGIN
  SELECT id INTO subcategory_id FROM subcategories 
  WHERE name = 'Standard Appliances';

  INSERT INTO products (subcategory_id, name, description, details, is_standard, sort_order) VALUES
    (subcategory_id, 'Whirlpool Range', 'Standard kitchen range with ceramic glass stovetop', 
     ARRAY['Easy clean flat ceramic glass stovetop', 'Temperature sensor', 'Self cleaning', 'Frozen Bake™ technology'], 
     true, 1),
    
    (subcategory_id, 'Whirlpool Dishwasher', 'Standard dishwasher with adjustable racks', 
     ARRAY['Adjustable upper rack', '55 dBA', '11" cup shelf', 'Extended soak cycle', 'Heavy cycle', 'Fingerprint resistant stainless steel'], 
     true, 2),
    
    (subcategory_id, 'Whirlpool Microwave', 'Microwave and exhaust fan combination', 
     ARRAY['Microwave + exhaust fan combination appliance', 'Microwave presets', 'Add 30 sec option', 'Dishwasher safe turntable plate'], 
     true, 3);

  -- Insert sample Kitchen Upgrade products
  SELECT id INTO subcategory_id FROM subcategories 
  WHERE name = 'Whirlpool Appliances';

  INSERT INTO products (subcategory_id, name, description, details, option_code, brand, sort_order) VALUES
    (subcategory_id, '36" Gas Cooktop', 'Gas cooktop with griddle', 
     ARRAY['Includes griddle', 'EZ-2-Lift™ hinged cast iron grates'], 
     '62611', 'Whirlpool', 1),
    
    (subcategory_id, '30" Electric Wall Oven', 'Electric wall oven with self-cleaning', 
     ARRAY['Keep Warm™ setting', 'Self-cleaning', 'Delay start', 'Electronic touch controls', '5.0 cu. ft. capacity'], 
     '62611 & 62631', 'Whirlpool', 2),
    
    (subcategory_id, 'Gas Range', 'Premium gas range with SpeedHeat burners', 
     ARRAY['SpeedHeat™ burners', 'Frozen Bake™ technology', 'Self cleaning', 'Edge-to-edge cast iron grates', 'Broil setting'], 
     '62735', 'Whirlpool', 3);

  -- Insert sample KitchenAid products
  SELECT id INTO subcategory_id FROM subcategories 
  WHERE name = 'KitchenAid Appliances';

  INSERT INTO products (subcategory_id, name, description, details, option_code, brand, sort_order) VALUES
    (subcategory_id, '36" Gas Cooktop', '5-burner gas cooktop with multiflame', 
     ARRAY['5-burner', '19,000 BTU multiflame', '5,000 BTU Even-Heat™ simmer', 'Electronic ignition', 'Full-width cast-iron grates'], 
     '62612', 'KitchenAid', 1),
    
    (subcategory_id, 'Dishwasher', 'Premium dishwasher with PrintShield finish', 
     ARRAY['PrintShield™ finish', 'Third-level utensil rack', 'ProWash™ cycle', '39 DBA quiet cleaning'], 
     '62612 & 62632', 'KitchenAid', 2);

  -- Insert sample Kitchen Plumbing products
  SELECT id INTO subcategory_id FROM subcategories 
  WHERE name = 'Kitchen Plumbing';

  INSERT INTO products (subcategory_id, name, description, details, option_code, dimensions, finish_options, sort_order) VALUES
    (subcategory_id, 'Single Bowl Undermount (SS)', 'Stainless steel undermount sink', 
     ARRAY['Brushed satin finish', '31-1/2" x 18-3/4" x 9-1/4"'], 
     '22545', '31-1/2" x 18-3/4" x 9-1/4"', ARRAY['Brushed Satin'], 1),
    
    (subcategory_id, 'Single Bowl Farmhouse Sink (Kohler)', 'Self-trimming farmhouse sink', 
     ARRAY['Self-trimming', '35-11/16" x 21-9/16" x 9-5/8"'], 
     '22545', '35-11/16" x 21-9/16" x 9-5/8"', ARRAY['White'], 2),
    
    (subcategory_id, 'Kitchen Faucets — Modern (Moen Sleek)', 'Modern pulldown kitchen faucet', 
     ARRAY['Pulldown hose', 'MotionSense touchless available'], 
     '22915', NULL, ARRAY['Stainless Steel', 'Matte Black'], 3);

END $$;
