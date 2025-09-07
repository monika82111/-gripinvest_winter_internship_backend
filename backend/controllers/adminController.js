const pool = require("../models/db");

// Get platform statistics
exports.getPlatformStats = async (req, res) => {
  try {
    // Get total users
    const [userCount] = await pool.query(
      "SELECT COUNT(*) as total FROM users WHERE role = 'user'"
    );

    // Get total investments and funds
    const [investmentStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_investments,
        SUM(amount) as total_funds,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active_investments,
        SUM(CASE WHEN status = 'matured' THEN 1 ELSE 0 END) as matured_investments,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled_investments
      FROM investments
    `);

    // Get total products
    const [productCount] = await pool.query(
      "SELECT COUNT(*) as total FROM investment_products"
    );

    // Get recent activity (last 30 days)
    const [recentActivity] = await pool.query(`
      SELECT COUNT(*) as recent_investments
      FROM investments 
      WHERE invested_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
    `);

    res.json({
      totalUsers: userCount[0].total,
      totalInvestments: investmentStats[0].total_investments || 0,
      totalFunds: investmentStats[0].total_funds || 0,
      activeInvestments: investmentStats[0].active_investments || 0,
      maturedInvestments: investmentStats[0].matured_investments || 0,
      cancelledInvestments: investmentStats[0].cancelled_investments || 0,
      totalProducts: productCount[0].total,
      recentInvestments: recentActivity[0].recent_investments || 0,
    });
  } catch (error) {
    console.error("Error fetching platform stats:", error);
    res.status(500).json({ error: "Failed to fetch platform statistics" });
  }
};

// Get all users with their investment summary
exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query(`
       SELECT 
         u.id,
         u.first_name,
         u.last_name,
         u.email,
         u.risk_appetite,
         u.balance,
         u.status,
         u.created_at,
         u.updated_at,
         COUNT(i.id) as total_investments,
         COALESCE(SUM(i.amount), 0) as total_amount,
         COALESCE(SUM(CASE WHEN i.status = 'active' THEN i.amount ELSE 0 END), 0) as active_amount,
         MAX(i.invested_at) as last_investment_date
       FROM users u
       LEFT JOIN investments i ON u.id = i.user_id
       WHERE u.role = 'user'
       GROUP BY u.id, u.first_name, u.last_name, u.email, u.risk_appetite, u.balance, u.status, u.created_at, u.updated_at
       ORDER BY u.created_at DESC
     `);

    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// Get user details with all investments
exports.getUserDetails = async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user info
    const [userRows] = await pool.query(
      "SELECT id, first_name, last_name, email, risk_appetite, balance, status, created_at, updated_at FROM users WHERE id = ? AND role = 'user'",
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get user investments
    const [investments] = await pool.query(
      `
      SELECT 
        i.*,
        p.name as product_name,
        p.investment_type,
        p.risk_level,
        p.annual_yield
      FROM investments i
      JOIN investment_products p ON i.product_id = p.id
      WHERE i.user_id = ?
      ORDER BY i.invested_at DESC
    `,
      [userId]
    );

    // Get user transaction logs
    const [logs] = await pool.query(
      `
      SELECT * FROM transaction_logs 
      WHERE user_id = ? 
      ORDER BY created_at DESC 
      LIMIT 50
    `,
      [userId]
    );

    res.json({
      user: userRows[0],
      investments,
      logs,
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    res.status(500).json({ error: "Failed to fetch user details" });
  }
};

// Update user status (suspend/activate)
exports.updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body; // 'active' or 'suspended'

    // Update user status
    await pool.query(
      "UPDATE users SET status = ? WHERE id = ? AND role = 'user'",
      [status, userId]
    );

    res.json({ message: "User status updated successfully" });
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ error: "Failed to update user status" });
  }
};

// Get platform analytics
exports.getPlatformAnalytics = async (req, res) => {
  try {
    // Investment trends by month
    const [monthlyTrends] = await pool.query(`
      SELECT 
        DATE_FORMAT(invested_at, '%Y-%m') as month,
        COUNT(*) as investment_count,
        SUM(amount) as total_amount
      FROM investments
      WHERE invested_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(invested_at, '%Y-%m')
      ORDER BY month
    `);

    // Risk distribution
    const [riskDistribution] = await pool.query(`
      SELECT 
        p.risk_level,
        COUNT(i.id) as investment_count,
        SUM(i.amount) as total_amount
      FROM investments i
      JOIN investment_products p ON i.product_id = p.id
      GROUP BY p.risk_level
    `);

    // Product performance
    const [productPerformance] = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.investment_type,
        p.risk_level,
        COUNT(i.id) as investor_count,
        SUM(i.amount) as total_invested,
        AVG(i.amount) as avg_investment
      FROM investment_products p
      LEFT JOIN investments i ON p.id = i.product_id
      GROUP BY p.id, p.name, p.investment_type, p.risk_level
      ORDER BY total_invested DESC
    `);

    // User growth
    const [userGrowth] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') as month,
        COUNT(*) as new_users
      FROM users
      WHERE role = 'user' AND created_at >= DATE_SUB(NOW(), INTERVAL 12 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month
    `);

    res.json({
      monthlyTrends,
      riskDistribution,
      productPerformance,
      userGrowth,
    });
  } catch (error) {
    console.error("Error fetching platform analytics:", error);
    res.status(500).json({ error: "Failed to fetch platform analytics" });
  }
};

// Get all transaction logs for admin
exports.getAllLogs = async (req, res) => {
  try {
    const [logs] = await pool.query(`
      SELECT 
        tl.*,
        u.first_name,
        u.last_name,
        u.email
      FROM transaction_logs tl
      LEFT JOIN users u ON tl.user_id = u.id
      ORDER BY tl.created_at DESC
      LIMIT 1000
    `);

    res.json(logs);
  } catch (error) {
    console.error("Error fetching logs:", error);
    res.status(500).json({ error: "Failed to fetch logs" });
  }
};
