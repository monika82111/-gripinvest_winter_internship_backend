const pool = require("../models/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

exports.signup = async (req, res) => {
  try {
    const { first_name, last_name, email, password, risk_appetite } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (first_name,last_name,email,password_hash,risk_appetite) VALUES (?,?,?,?,?)`,
      [
        first_name,
        last_name,
        email,
        hashedPassword,
        risk_appetite || "moderate",
      ]
    );
    // Fetch created user to get UUID id
    const [createdRows] = await pool.query(
      `SELECT id,email,role FROM users WHERE email = ?`,
      [email]
    );
    const created = createdRows[0];
    res.status(201).json({ message: "User created", userId: created.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query(`SELECT * FROM users WHERE email=?`, [
      email,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.me = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT id, first_name, last_name, email, risk_appetite, balance, role FROM users WHERE id = ?`,
      [userId]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.requestPasswordReset = async (req, res) => {
  const { email } = req.body;
  const [rows] = await pool.query(`SELECT id FROM users WHERE email = ?`, [
    email,
  ]);
  if (rows.length === 0)
    return res.status(404).json({ message: "User not found" });
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  await pool.query(
    `INSERT INTO password_resets (email, otp, expires_at) VALUES (?,?,?)`,
    [email, otp, expires]
  );

  // Send OTP via nodemailer
  try {
    const nodemailer = require("nodemailer");
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: !!process.env.SMTP_SECURE, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const from = process.env.MAIL_FROM || process.env.SMTP_USER;
    await transporter.sendMail({
      from,
      to: email,
      subject: "Your OTP for Password Reset",
      text: `Your OTP is ${otp}. It expires in 15 minutes.`,
      html: `<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111">
              <h2>Password Reset OTP</h2>
              <p>Your OTP is <strong style="font-size:20px">${otp}</strong>.</p>
              <p>This code will expire in 15 minutes.</p>
              <p>If you did not request this, please ignore this email.</p>
            </div>`,
    });
  } catch (e) {
    // Do not expose internal error to user
    console.error("OTP email send failed:", e.message);
  }

  res.json({ message: "OTP sent to email" });
};

exports.resetPassword = async (req, res) => {
  const { email, otp, new_password } = req.body;
  const [rows] = await pool.query(
    `SELECT * FROM password_resets WHERE email = ? AND otp = ? AND used = 0 ORDER BY created_at DESC LIMIT 1`,
    [email, otp]
  );
  if (rows.length === 0)
    return res.status(400).json({ message: "Invalid OTP" });
  const pr = rows[0];
  if (new Date(pr.expires_at) < new Date())
    return res.status(400).json({ message: "OTP expired" });
  const hashed = await bcrypt.hash(new_password, 10);
  await pool.query(`UPDATE users SET password_hash = ? WHERE email = ?`, [
    hashed,
    email,
  ]);
  await pool.query(`UPDATE password_resets SET used = 1 WHERE id = ?`, [pr.id]);
  res.json({ message: "Password updated" });
};

exports.passwordStrengthAdvice = async (req, res) => {
  const { password } = req.body;
  // Placeholder simple advice until AI integration
  const advice = [];
  if (password.length < 12) advice.push("Use at least 12 characters");
  if (!/[A-Z]/.test(password)) advice.push("Add uppercase letters");
  if (!/[a-z]/.test(password)) advice.push("Add lowercase letters");
  if (!/[0-9]/.test(password)) advice.push("Include numbers");
  if (!/[^A-Za-z0-9]/.test(password)) advice.push("Include special characters");
  const score = Math.min(
    4,
    advice.length === 0 ? 4 : 4 - Math.min(3, advice.length)
  );
  res.json({ advice, score });
};
