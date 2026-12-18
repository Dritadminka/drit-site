USE comfy_shop;

CREATE TABLE IF NOT EXISTS admin_archived_orders (
  order_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  archived_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_admin_archived_orders_order
    FOREIGN KEY (order_id) REFERENCES orders(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;
