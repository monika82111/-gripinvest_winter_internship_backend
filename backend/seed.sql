-- 1️⃣ Create database if not exists
CREATE DATABASE IF NOT EXISTS gripinvest;

-- 2️⃣ Select the database
USE gripinvest;

-- 3️⃣ Users table
CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    risk_appetite ENUM('low','moderate','high') DEFAULT 'moderate',
    role ENUM('user','admin') DEFAULT 'user',
    balance DECIMAL(12,2) DEFAULT 100000.00,
    status ENUM('active','suspended') DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4️⃣ Investment products table
CREATE TABLE IF NOT EXISTS investment_products (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    investment_type ENUM('bond','fd','mf','etf','other') NOT NULL,
    tenure_months INT NOT NULL,
    annual_yield DECIMAL(5,2) NOT NULL,
    risk_level ENUM('low','moderate','high') NOT NULL,
    min_investment DECIMAL(12,2) DEFAULT 1000.00,
    max_investment DECIMAL(12,2),
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 5️⃣ Investments table
CREATE TABLE IF NOT EXISTS investments (
    id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    product_id CHAR(36) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    invested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active','matured','cancelled') DEFAULT 'active',
    expected_return DECIMAL(12,2),
    maturity_date DATE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES investment_products(id) ON DELETE CASCADE
);

-- 6️⃣ Transaction logs table
CREATE TABLE IF NOT EXISTS transaction_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36),
    email VARCHAR(255),
    endpoint VARCHAR(255) NOT NULL,
    http_method ENUM('GET','POST','PUT','DELETE') NOT NULL,
    status_code INT NOT NULL,
    error_message TEXT,
    amount DECIMAL(12,2),
    transaction_type VARCHAR(50),
    message VARCHAR(255),
    success TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 7️⃣ Password resets table
CREATE TABLE IF NOT EXISTS password_resets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp VARCHAR(10) NOT NULL,
    expires_at DATETIME NOT NULL,
    used TINYINT(1) DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 8️⃣ Insert Admin account (password: admin123)
INSERT INTO users (id, first_name, last_name, email, password_hash, risk_appetite, role, balance)
VALUES ('admin-1','Admin','User','admin@example.com','$2a$12$pQWx40lnNa50XnSMxnSVQOnrMJUHdJzE4HLQZ84nrmq5bJH7tNA32','moderate','admin', 1000000.00);

-- 9️⃣ Insert demo users (password: password123)
INSERT INTO users (id, first_name, last_name, email, password_hash, risk_appetite, role, balance)
VALUES 
('user-1','Shruti','Goyal','shruti@gmail.com','$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4X8Qj8Qj8Q','moderate','user', 150000.00),
('user-2','Jai','Verma','jaiverma@gmail.com','$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4X8Qj8Qj8Q','high','user', 200000.00),
('user-3','Aastha','Kaushik','aastha123@gmail.com','$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4X8Qj8Qj8Q','low','user', 75000.00);

-- 🔟 Insert demo investment products
INSERT INTO investment_products (id, name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description)
VALUES 
('prod-1','Government Bond','bond',12,6.50,'low',1000,50000,'Safe government-backed bond with guaranteed returns'),
('prod-2','Balanced Mutual Fund','mf',24,10.00,'moderate',5000,100000,'Diversified equity-debt fund with moderate risk'),
('prod-3','Fixed Deposit - Bank X','fd',36,7.25,'low',1000,200000,'High-yield fixed deposit with Bank X'),
('prod-4','Technology ETF','etf',12,12.50,'high',10000,200000,'Technology sector exchange-traded fund'),
('prod-5','Corporate Bond','bond',18,8.75,'moderate',2500,75000,'High-grade corporate bond with good returns'),
('prod-6','Equity Mutual Fund','mf',36,15.00,'high',10000,500000,'Pure equity fund for long-term growth'),
('prod-7','Senior Citizen FD','fd',60,8.50,'low',500,100000,'Special fixed deposit for senior citizens'),
('prod-8','Index ETF','etf',24,11.00,'moderate',5000,300000,'Broad market index exchange-traded fund'),
('prod-9','Real Estate Fund','etf',48,9.25,'moderate',10000,500000,'Fund investing in diversified real estate properties');


-- 1️⃣1️⃣ Insert sample investments
INSERT INTO investments (id, user_id, product_id, amount, invested_at, status, expected_return, maturity_date)
VALUES 
('inv-1','user-1','prod-1',10000,NOW(),'active',650.00,DATE_ADD(NOW(), INTERVAL 12 MONTH)),
('inv-2','user-2','prod-2',20000,NOW(),'active',2000.00,DATE_ADD(NOW(), INTERVAL 24 MONTH)),
('inv-3','user-1','prod-5',15000,NOW(),'active',1312.50,DATE_ADD(NOW(), INTERVAL 18 MONTH)),
('inv-4','user-3','prod-3',5000,NOW(),'active',1087.50,DATE_ADD(NOW(), INTERVAL 36 MONTH)),
('inv-5','user-2','prod-4',25000,NOW(),'active',3125.00,DATE_ADD(NOW(), INTERVAL 12 MONTH));

-- 1️⃣2️⃣ Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_investments_user_id ON investments(user_id);
CREATE INDEX idx_investments_product_id ON investments(product_id);
CREATE INDEX idx_investments_status ON investments(status);
CREATE INDEX idx_investments_maturity_date ON investments(maturity_date);
CREATE INDEX idx_transaction_logs_user_id ON transaction_logs(user_id);
CREATE INDEX idx_transaction_logs_created_at ON transaction_logs(created_at);
CREATE INDEX idx_investment_products_type ON investment_products(investment_type);
CREATE INDEX idx_investment_products_risk_level ON investment_products(risk_level);

