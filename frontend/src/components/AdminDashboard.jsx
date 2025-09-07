import React, { useEffect, useState } from "react";
import {
  getPlatformStats,
  getAllUsers,
  getUserDetails,
  updateUserStatus,
  getPlatformAnalytics,
  getAllLogs,
  getAllInvestments,
  getProducts,
} from "../utils/api";
import ProductManagement from "./Admin/ProductManagement";
import InvestmentMonitoring from "./Admin/InvestmentMonitoring";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";


export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [platformMetrics, setPlatformMetrics] = useState({
    totalUsers: 0,
    totalInvestments: 0,
    totalFunds: 0,
    activeInvestments: 0,
    maturedInvestments: 0,
    cancelledInvestments: 0,
    totalProducts: 0,
    recentInvestments: 0,
  });
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

   const metricsBarData = [
     { name: "Users", value: platformMetrics.totalUsers, color: "#3B82F6" },
     {
       name: "Investments",
       value: platformMetrics.totalInvestments,
       color: "#10B981",
     },
     {
       name: "Products",
       value: platformMetrics.totalProducts,
       color: "#8B5CF6",
     },
     {
       name: "Recent (30d)",
       value: platformMetrics.recentInvestments,
       color: "#F59E0B",
     },
   ];

  useEffect(() => {
    loadPlatformData();
  }, []);

  const loadPlatformData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, analyticsRes] = await Promise.all([
        getPlatformStats(),
        getAllUsers(),
        getPlatformAnalytics(),
      ]);

      // Set platform metrics from API
      setPlatformMetrics(statsRes.data);

      // Set users data from API
      setUsers(usersRes.data);

      // Set analytics data
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Failed to load platform data:", err);
      // Fallback to old method if new APIs fail
      try {
        const [investmentsRes] = await Promise.all([getAllInvestments()]);

        const investments = investmentsRes.data || [];
        const uniqueUsers = [...new Set(investments.map((inv) => inv.email))];

        setPlatformMetrics({
          totalUsers: uniqueUsers.length,
          totalInvestments: investments.length,
          totalFunds: investments.reduce(
            (sum, inv) => sum + (inv.amount || 0),
            0
          ),
          activeInvestments: investments.filter(
            (inv) => inv.status === "active"
          ).length,
          maturedInvestments: investments.filter(
            (inv) => inv.status === "matured"
          ).length,
          cancelledInvestments: investments.filter(
            (inv) => inv.status === "cancelled"
          ).length,
          totalProducts: 0,
          recentInvestments: 0,
        });

        setUsers(
          uniqueUsers.map((email, index) => ({
            id: index + 1,
            email,
            first_name: email.split("@")[0],
            last_name: "",
            total_investments: investments.filter((inv) => inv.email === email)
              .length,
            total_amount: investments
              .filter((inv) => inv.email === email)
              .reduce((sum, inv) => sum + inv.amount, 0),
            created_at: new Date().toISOString(),
          }))
        );
      } catch (fallbackErr) {
        console.error("Fallback also failed:", fallbackErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleUserStatusUpdate = async (userId, status) => {
    try {
      await updateUserStatus(userId, status);
      alert(
        `User ${
          status === "suspended" ? "suspended" : "activated"
        } successfully`
      );
      // Reload data
      loadPlatformData();
    } catch (error) {
      console.error("Failed to update user status:", error);
      alert("Failed to update user status");
    }
  };

  const exportToCSV = (data, filename) => {
    if (!data || data.length === 0) {
      alert("No data to export");
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers.map((header) => `"${row[header] || ""}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    // Simple PDF export using browser print functionality
    const printWindow = window.open("", "_blank");
    const content = document.getElementById("admin-dashboard-content");
    printWindow.document.write(`
      <html>
        <head>
          <title>Admin Dashboard Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .metrics { display: flex; justify-content: space-around; margin-bottom: 30px; }
            .metric { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Admin Dashboard Report</h1>
            <p>Generated on: ${new Date().toLocaleDateString()}</p>
          </div>
          <div class="metrics">
            <div class="metric">
              <h3>Total Users</h3>
              <p>${platformMetrics.totalUsers}</p>
            </div>
            <div class="metric">
              <h3>Total Investments</h3>
              <p>${platformMetrics.totalInvestments}</p>
            </div>
            <div class="metric">
              <h3>Total Funds</h3>
              <p>${formatCurrency(platformMetrics.totalFunds)}</p>
            </div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const tabs = [
    { id: "overview", label: "Platform Overview", icon: "📊" },
    { id: "users", label: "User Management", icon: "👥" },
    { id: "products", label: "Product Management", icon: "📦" },
    { id: "investments", label: "Investment Monitoring", icon: "💰" },
    { id: "reports", label: "Reports & Analytics", icon: "📈" },
  ];

  return (
    <div id="admin-dashboard-content" className="max-w-7xl mx-auto px-4 py-8">
      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-3 px-1 border-b-2 font-medium text-sm whitespace-nowrap flex items-center gap-2 ${
                activeTab === tab.id
                  ? "border-yellow-100 text-yellow-100"
                  : "border-transparent text-gray-200 hover:text-gray-100 hover:border-gray-100"
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Platform Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Summary Cards */}
          <section>
            <h2 className="text-xl font-semibold text-indigo-50 mb-4">
              Platform Metrics Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {/* Total Funds */}
              <div className="bg-white rounded-md p-4 border border-yellow-100 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-md">
                    <span className="text-purple-600 text-lg">💎</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-xs text-gray-600">Total Funds</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {formatCurrency(platformMetrics.totalFunds)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Active */}
              <div className="bg-white rounded-md p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-md">
                    <span className="text-yellow-600 text-lg">🟢</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-xs text-gray-600">Active</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {platformMetrics.activeInvestments}
                    </p>
                  </div>
                </div>
              </div>

              {/* Matured */}
              <div className="bg-white rounded-md p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-md">
                    <span className="text-blue-600 text-lg">✅</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-xs text-gray-600">Matured</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {platformMetrics.maturedInvestments}
                    </p>
                  </div>
                </div>
              </div>

              {/* Cancelled */}
              <div className="bg-white rounded-md p-4 border border-gray-200 shadow-sm">
                <div className="flex items-center">
                  <div className="p-2 bg-red-100 rounded-md">
                    <span className="text-red-600 text-lg">❌</span>
                  </div>
                  <div className="ml-3">
                    <p className="text-xs text-gray-600">Cancelled</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {platformMetrics.cancelledInvestments}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <div className="bg-indigo-50 rounded-xl border border-gray-100 p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 mb-4">
              Platform Metrics Overview
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={metricsBarData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [value.toLocaleString()]} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {metricsBarData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === "users" && (
        <div className="space-y-6">
          <div className="flex justify-end items-center">
            
            <div className="flex gap-2">
              <button
                onClick={() => exportToCSV(users, "users")}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Export CSV
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg  overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Total Investments
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Total Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Balance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-100 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {user.email}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.total_investments}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(user.total_amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(user.balance || 0)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            user.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {user.status || "active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(
                          user.last_investment_date || user.created_at
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        
                        <button
                          onClick={() =>
                            handleUserStatusUpdate(
                              user.id,
                              user.status === "active" ? "suspended" : "active"
                            )
                          }
                          className={`${
                            user.status === "active"
                              ? "text-red-600 hover:text-red-900"
                              : "text-green-600 hover:text-green-900"
                          }`}
                        >
                          {user.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td
                        colSpan="7"
                        className="px-6 py-4 text-center text-gray-500"
                      >
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Product Management Tab */}
      {activeTab === "products" && <ProductManagement />}

      {/* Investment Monitoring Tab */}
      {activeTab === "investments" && <InvestmentMonitoring />}

      {/* Reports & Analytics Tab */}
      {activeTab === "reports" && (
        <div className="space-y-6">
          <div className="flex justify-end items-center">
            <div className="flex gap-2">
              <button
                onClick={exportToPDF}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Export PDF
              </button>
              <button
                onClick={() => exportToCSV(users, "platform-report")}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Export CSV
              </button>
            </div>
          </div>

          {/* Portfolio Statistics */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Overall Portfolio Statistics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {formatCurrency(platformMetrics.totalFunds)}
                </div>
                <div className="text-sm text-gray-600">
                  Total Assets Under Management
                </div>
              </div>
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {platformMetrics.totalUsers}
                </div>
                <div className="text-sm text-gray-600">Active Investors</div>
              </div>
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {platformMetrics.totalInvestments}
                </div>
                <div className="text-sm text-gray-600">Total Transactions</div>
              </div>
              <div className="text-center p-4 bg-indigo-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {platformMetrics.totalUsers > 0
                    ? formatCurrency(
                        platformMetrics.totalFunds / platformMetrics.totalUsers
                      )
                    : formatCurrency(0)}
                </div>
                <div className="text-sm text-gray-600">
                  Average Investment per User
                </div>
              </div>
            </div>
          </div>

        

          {/* Export Options */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              Export Reports
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">User Report</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Export all user data and their investment history
                </p>
                <button
                  onClick={() => exportToCSV(users, "user-report")}
                  className="w-full px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  Export User Data
                </button>
              </div>
              <div className="p-4 border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">
                  Platform Summary
                </h4>
                <p className="text-sm text-gray-600 mb-3">
                  Export platform metrics and performance data
                </p>
                <button
                  onClick={() =>
                    exportToCSV([platformMetrics], "platform-summary")
                  }
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Export Platform Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-sm text-gray-600">Loading admin data...</p>
        </div>
      )}
    </div>
  );
}
