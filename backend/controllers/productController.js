const pool = require("../models/db");

exports.getProducts = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM investment_products");
  res.json(rows);
};

exports.createProduct = async (req, res) => {
  const {
    name,
    investment_type,
    tenure_months,
    annual_yield,
    risk_level,
    min_investment,
    max_investment,
    description,
  } = req.body;
  const [uuidRows] = await pool.query(`SELECT UUID() AS id`);
  const newId = uuidRows[0].id;
  await pool.query(
    `INSERT INTO investment_products 
      (id, name, investment_type, tenure_months, annual_yield, risk_level, min_investment, max_investment, description) 
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [
      newId,
      name,
      investment_type,
      tenure_months,
      annual_yield,
      risk_level,
      min_investment,
      max_investment,
      description,
    ]
  );
  res.status(201).json({ message: "Product created", id: newId });
};

exports.generateDescription = async (req, res) => {
  const { name, investment_type, tenure_months, annual_yield, risk_level } =
    req.body;
  // Placeholder for AI-generated description
  const description = `${name} is a ${risk_level} risk ${investment_type} with ${annual_yield}% annual yield over ${tenure_months} months.`;
  res.json({ description });
};

exports.recommendations = async (req, res) => {
  // Simple rule-based recommendations by user risk_appetite
  const userRisk = req.user?.risk_appetite || "moderate";
  const mapping = {
    low: ["low", "moderate"],
    moderate: ["moderate", "low"],
    high: ["high", "moderate"],
  };
  const allowed = mapping[userRisk] || ["moderate"];
  const placeholders = allowed.map(() => "?").join(",");
  const [rows] = await pool.query(
    `SELECT * FROM investment_products WHERE risk_level IN (${placeholders}) ORDER BY annual_yield DESC LIMIT 6`,
    allowed
  );
  res.json({ risk_appetite: userRisk, products: rows });
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const {
    name,
    investment_type,
    tenure_months,
    annual_yield,
    risk_level,
    min_investment,
    max_investment,
    description,
  } = req.body;
  const [result] = await pool.query(
    `UPDATE investment_products SET 
      name = ?, investment_type = ?, tenure_months = ?, annual_yield = ?, risk_level = ?, min_investment = ?, max_investment = ?, description = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      name,
      investment_type,
      tenure_months,
      annual_yield,
      risk_level,
      min_investment,
      max_investment,
      description,
      id,
    ]
  );
  if (result.affectedRows === 0)
    return res.status(404).json({ message: "Not found" });
  res.json({ message: "Product updated" });
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  const [result] = await pool.query(
    `DELETE FROM investment_products WHERE id = ?`,
    [id]
  );
  if (result.affectedRows === 0)
    return res.status(404).json({ message: "Not found" });
  res.json({ message: "Product deleted" });
};
