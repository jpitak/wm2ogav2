-- ============================================================
--  WM2 OGA International — SQL Schema
--  Version: 2.2
--  Compatible: MySQL 8.0+ / PostgreSQL 13+ / SQL Server 2019+
-- ============================================================

-- ── DROP (สำหรับ reset) ─────────────────────────────────────
DROP TABLE IF EXISTS Transactions;
DROP TABLE IF EXISTS Inventory;
DROP TABLE IF EXISTS Products;
DROP TABLE IF EXISTS Users;
DROP TABLE IF EXISTS SyncLog;

-- ── TABLES ──────────────────────────────────────────────────

CREATE TABLE Users (
    id          INT PRIMARY KEY AUTO_INCREMENT,
    name        VARCHAR(255)  NOT NULL,
    role        ENUM('Admin','Manager','Operator','Viewer') DEFAULT 'Operator',
    username    VARCHAR(100)  UNIQUE,
    password    VARCHAR(255),
    last_login  DATETIME,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active   TINYINT(1)    DEFAULT 1
);

CREATE TABLE Products (
    id          INT PRIMARY KEY AUTO_INCREMENT,
    code        VARCHAR(50)   UNIQUE,
    name        VARCHAR(255)  NOT NULL,
    category    VARCHAR(100),
    unit        VARCHAR(50)   DEFAULT 'ชิ้น',
    min_qty     INT           DEFAULT 10,
    description TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE Inventory (
    id           INT PRIMARY KEY AUTO_INCREMENT,
    product_id   INT           NOT NULL,
    quantity     INT           DEFAULT 0,
    location     VARCHAR(100),
    status       ENUM('OK','Low','Out') DEFAULT 'OK',
    date_updated DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    synced_gs    TINYINT(1)    DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES Products(id) ON DELETE CASCADE
);

CREATE TABLE Transactions (
    id          INT PRIMARY KEY AUTO_INCREMENT,
    type        ENUM('IN','OUT')  NOT NULL,
    product_id  INT,
    qty         INT               NOT NULL,
    user_id     INT,
    note        VARCHAR(500),
    timestamp   DATETIME DEFAULT CURRENT_TIMESTAMP,
    synced_gs   TINYINT(1)        DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES Products(id),
    FOREIGN KEY (user_id)    REFERENCES Users(id)
);

CREATE TABLE SyncLog (
    id          INT PRIMARY KEY AUTO_INCREMENT,
    sheet       VARCHAR(50),
    action      ENUM('read','create','update','delete','bulk'),
    rows_count  INT DEFAULT 0,
    status      ENUM('success','error','pending') DEFAULT 'pending',
    message     TEXT,
    synced_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ── INDEXES ─────────────────────────────────────────────────
CREATE INDEX idx_inventory_product ON Inventory(product_id);
CREATE INDEX idx_inventory_status  ON Inventory(status);
CREATE INDEX idx_transactions_type ON Transactions(type);
CREATE INDEX idx_transactions_ts   ON Transactions(timestamp);
CREATE INDEX idx_transactions_pid  ON Transactions(product_id);

-- ── VIEWS ───────────────────────────────────────────────────
CREATE VIEW v_inventory_full AS
SELECT
    i.id,
    p.code        AS product_code,
    p.name        AS product_name,
    p.category,
    i.quantity,
    p.unit,
    i.location,
    i.status,
    i.date_updated
FROM Inventory i
JOIN Products p ON i.product_id = p.id;

CREATE VIEW v_transactions_full AS
SELECT
    t.id,
    t.type,
    p.name        AS product_name,
    t.qty,
    u.name        AS user_name,
    t.note,
    t.timestamp
FROM Transactions t
LEFT JOIN Products p ON t.product_id = p.id
LEFT JOIN Users    u ON t.user_id    = u.id;

-- ── STORED PROCEDURES ───────────────────────────────────────

DELIMITER //

CREATE PROCEDURE sp_record_transaction(
    IN p_type        ENUM('IN','OUT'),
    IN p_product_id  INT,
    IN p_qty         INT,
    IN p_user_id     INT,
    IN p_note        VARCHAR(500)
)
BEGIN
    DECLARE v_current_qty INT DEFAULT 0;
    DECLARE v_new_qty     INT DEFAULT 0;
    DECLARE v_status      VARCHAR(10);

    -- Insert transaction
    INSERT INTO Transactions(type, product_id, qty, user_id, note)
    VALUES (p_type, p_product_id, p_qty, p_user_id, p_note);

    -- Update inventory
    SELECT quantity INTO v_current_qty FROM Inventory WHERE product_id = p_product_id;
    SET v_new_qty = IF(p_type='IN', v_current_qty + p_qty, v_current_qty - p_qty);
    IF v_new_qty < 0 THEN SET v_new_qty = 0; END IF;
    SET v_status = IF(v_new_qty = 0, 'Out', IF(v_new_qty <= 10, 'Low', 'OK'));

    UPDATE Inventory SET quantity = v_new_qty, status = v_status WHERE product_id = p_product_id;
END //

DELIMITER ;

-- ── SAMPLE DATA ─────────────────────────────────────────────
INSERT INTO Users(name, role, username) VALUES
('Admin',         'Admin',    'admin'),
('สมชาย ใจดี',   'Operator', 'somchai'),
('สมหญิง มีสุข', 'Manager',  'somying');

INSERT INTO Products(code, name, category, unit, min_qty) VALUES
('OIL-5W30',  'น้ำมันเครื่อง 5W-30',  'น้ำมัน',  'ลิตร', 20),
('FILTER-AIR','ฟิลเตอร์อากาศ Toyota', 'ฟิลเตอร์', 'ชิ้น', 5),
('BRAKE-HON', 'เบรคแพด Honda',         'เบรค',     'ชุด',  5),
('SPARK-NGK', 'หัวเทียน NGK',          'ไฟฟ้า',   'ชิ้น', 10),
('TIRE-195',  'ยางรถ 195/65R15',       'ยาง',      'เส้น', 4);

INSERT INTO Inventory(product_id, quantity, location, status) VALUES
(1, 150, 'A-01',     'OK'),
(2,  12, 'B-03',     'Low'),
(3,   0, 'C-Shelf-2','Out'),
(4,  88, 'A-05',     'OK'),
(5,  25, 'D-01',     'OK');

-- ── END OF SCHEMA ────────────────────────────────────────────
