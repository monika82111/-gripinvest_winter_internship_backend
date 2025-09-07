const pool = require("../models/db");

exports.invest = async (req, res) => {
  try {
    const authUserId = req.user.id;
    const { product_id, amount } = req.body;

    // Fetch product to enforce min/max and compute returns
    const [products] = await pool.query(
      `SELECT id, annual_yield, tenure_months, min_investment, max_investment FROM investment_products WHERE id = ?`,
      [product_id]
    );
    if (products.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    const product = products[0];

    if (
      product.min_investment &&
      Number(amount) < Number(product.min_investment)
    ) {
      return res
        .status(400)
        .json({ message: "Amount below minimum investment" });
    }
    if (
      product.max_investment &&
      Number(amount) > Number(product.max_investment)
    ) {
      return res
        .status(400)
        .json({ message: "Amount exceeds maximum investment" });
    }

    // Simple interest approximation for expected return
    const years = Number(product.tenure_months) / 12;
    const expected_return = Number(
      (Number(amount) * (Number(product.annual_yield) / 100) * years).toFixed(2)
    );

    // Compute maturity date
    const maturityDate = new Date();
    maturityDate.setMonth(
      maturityDate.getMonth() + Number(product.tenure_months)
    );
    const maturity_date = maturityDate.toISOString().slice(0, 10);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [users] = await connection.query(
        `SELECT balance FROM users WHERE id = ? FOR UPDATE`,
        [authUserId]
      );
      if (users.length === 0) {
        await connection.rollback();
        connection.release();
        return res.status(404).json({ message: "User not found" });
      }
      const currentBalance = Number(users[0].balance || 0);
      if (currentBalance < Number(amount)) {
        await connection.rollback();
        connection.release();
        return res.status(400).json({ message: "Insufficient balance" });
      }
      await connection.query(
        `UPDATE users SET balance = balance - ? WHERE id = ?`,
        [amount, authUserId]
      );
      const [uuidRows] = await connection.query(`SELECT UUID() AS id`);
      const newId = uuidRows[0].id;
      await connection.query(
        `INSERT INTO investments (id, user_id, product_id, amount, expected_return, maturity_date) VALUES (?,?,?,?,?,?)`,
        [newId, authUserId, product_id, amount, expected_return, maturity_date]
      );
      // Write monetary transaction log (success)
      try {
        await connection.query(
          `INSERT INTO transaction_logs (user_id, email, endpoint, http_method, status_code, error_message, amount, transaction_type, message, success)
           VALUES (?,?,?,?,?,?,?,?,?,?)`,
          [
            authUserId,
            req.user?.email || null,
            "/api/investments",
            "POST",
            201,
            null,
            amount,
            "investment",
            `Invested ₹${amount} with expected return ₹${expected_return}`,
            1,
          ]
        );
      } catch {}

      await connection.commit();
      connection.release();

      return res.status(201).json({
        message: "Investment successful",
        id: newId,
        expected_return,
        maturity_date,
      });
    } catch (txErr) {
      try {
        await connection.rollback();
      } catch {}
      connection.release();
      // Write monetary transaction log (failure)
      try {
        await pool.query(
          `INSERT INTO transaction_logs (user_id, email, endpoint, http_method, status_code, error_message, amount, transaction_type, message, success)
           VALUES (?,?,?,?,?,?,?,?,?,?)`,
          [
            authUserId,
            req.user?.email || null,
            "/api/investments",
            "POST",
            500,
            txErr.message,
            amount,
            "investment",
            "Investment failed",
            0,
          ]
        );
      } catch {}
      return res.status(500).json({ error: txErr.message });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

exports.getPortfolio = async (req, res) => {
  const userId = req.params.userId;
  if (req.user.id !== userId) {
    return res.status(403).json({ message: "Forbidden" });
  }
  const [rows] = await pool.query(
    `SELECT 
       i.id,
       p.name,
       i.amount,
       i.status,
       COALESCE(i.expected_return, 0) AS expected_return,
       i.invested_at,
       i.maturity_date
     FROM investments i 
     JOIN investment_products p ON i.product_id = p.id
     WHERE i.user_id = ?
     ORDER BY i.invested_at DESC`,
    [userId]
  );
  // Placeholder AI insights: sum and risk distribution by joining product risk_level
  const [riskRows] = await pool.query(
    `SELECT p.risk_level, SUM(i.amount) as total_amount
     FROM investments i JOIN investment_products p ON i.product_id = p.id
     WHERE i.user_id = ? GROUP BY p.risk_level`,
    [userId]
  );
  const total = rows.reduce((acc, r) => acc + Number(r.amount), 0);
  const riskDistribution = riskRows.map((r) => ({
    risk_level: r.risk_level,
    percentage: total
      ? Number(((Number(r.total_amount) / total) * 100).toFixed(2))
      : 0,
  }));
  res.json({
    investments: rows,
    total_invested: total,
    risk_distribution: riskDistribution,
  });
};
