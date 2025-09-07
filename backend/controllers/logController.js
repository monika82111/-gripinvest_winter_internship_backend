const pool = require("../models/db");

exports.fetchLogsByUser = async (req, res) => {
  const { userId } = req.params;
  const [rows] = await pool.query(
    `SELECT id, user_id, email, amount, transaction_type, message, success, created_at
     FROM transaction_logs
     WHERE user_id = ? AND amount IS NOT NULL
     ORDER BY created_at DESC LIMIT 200`,
    [userId]
  );
  res.json(rows);
};

exports.fetchLogsByEmail = async (req, res) => {
  const { email } = req.params;
  const [rows] = await pool.query(
    `SELECT id, user_id, email, amount, transaction_type, message, success, created_at
     FROM transaction_logs
     WHERE email = ? AND amount IS NOT NULL
     ORDER BY created_at DESC LIMIT 200`,
    [email]
  );
  res.json(rows);
};

exports.summarizeErrors = async (req, res) => {
  const { userId } = req.params;
  const [rows] = await pool.query(
    `SELECT status_code, error_message FROM transaction_logs WHERE user_id = ? AND error_message IS NOT NULL ORDER BY created_at DESC LIMIT 500`,
    [userId]
  );
  // Placeholder simple summary until AI integration is added
  const errorCounts = rows.reduce((acc, r) => {
    const key = r.status_code;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  res.json({ totalErrors: rows.length, byStatusCode: errorCounts });
};

exports.adminAllInvestments = async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT i.id, u.email, p.name, i.amount, i.status, i.expected_return, i.invested_at
     FROM investments i JOIN users u ON i.user_id = u.id JOIN investment_products p ON i.product_id = p.id
     ORDER BY i.invested_at DESC LIMIT 500`
  );
  res.json(rows);
};
