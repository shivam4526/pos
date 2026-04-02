-- Inventory Management Schema for UC-POS

-- Inventory table
CREATE TABLE IF NOT EXISTS inventory (
    id SERIAL PRIMARY KEY,
    menu_item_id INTEGER NOT NULL REFERENCES menu_items(id) ON DELETE CASCADE,
    outlet_id INTEGER NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
    current_stock INTEGER NOT NULL DEFAULT 0,
    min_stock_level INTEGER NOT NULL DEFAULT 10,
    unit_cost DECIMAL(10,2) NOT NULL,
    last_restocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(menu_item_id, outlet_id)
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
    id SERIAL PRIMARY KEY,
    inventory_id INTEGER NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('IN', 'OUT', 'ADJUSTMENT', 'WASTE')),
    quantity INTEGER NOT NULL,
    reason TEXT,
    created_by INTEGER REFERENCES merchants(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Low stock alerts
CREATE TABLE IF NOT EXISTS low_stock_alerts (
    id SERIAL PRIMARY KEY,
    inventory_id INTEGER NOT NULL REFERENCES inventory(id) ON DELETE CASCADE,
    alert_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_inventory_menu_item ON inventory(menu_item_id);
CREATE INDEX IF NOT EXISTS idx_inventory_outlet ON inventory(outlet_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_inventory ON stock_movements(inventory_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_date ON stock_movements(created_at);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_inventory_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_inventory_updated_at 
    BEFORE UPDATE ON inventory 
    FOR EACH ROW 
    EXECUTE FUNCTION update_inventory_updated_at();

-- Insert initial inventory for existing menu items
INSERT INTO inventory (menu_item_id, outlet_id, current_stock, min_stock_level, unit_cost)
SELECT 
    mi.id,
    1, -- Assuming outlet_id = 1 for demo
    CASE 
        WHEN mi.name LIKE '%Burger%' THEN 50
        WHEN mi.name LIKE '%Chicken%' THEN 30
        WHEN mi.name LIKE '%Pasta%' THEN 25
        WHEN mi.name LIKE '%Salad%' THEN 40
        WHEN mi.name LIKE '%Soup%' THEN 60
        WHEN mi.name LIKE '%Rolls%' THEN 80
        WHEN mi.name LIKE '%Bread%' THEN 100
        ELSE 20
    END as current_stock,
    10 as min_stock_level,
    CASE 
        WHEN mi.name LIKE '%Burger%' THEN 8.00
        WHEN mi.name LIKE '%Chicken%' THEN 6.50
        WHEN mi.name LIKE '%Pasta%' THEN 4.50
        WHEN mi.name LIKE '%Salad%' THEN 3.50
        WHEN mi.name LIKE '%Soup%' THEN 2.00
        WHEN mi.name LIKE '%Rolls%' THEN 2.50
        WHEN mi.name LIKE '%Bread%' THEN 1.50
        ELSE 5.00
    END as unit_cost
FROM menu_items mi
WHERE mi.is_available = true;
