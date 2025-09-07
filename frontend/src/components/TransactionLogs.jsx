import React, { useEffect, useState } from "react";
import { getLogs, getMe } from "../utils/api";

export default function TransactionLogs() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    dateRange: "",
    search: "",
  });
  const [aiSummary, setAiSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [logs, filters]);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const me = await getMe();
      const res = await getLogs(me.data.id);
      setLogs(res.data);
    } catch (err) {
      alert(
        "Failed to load transaction logs: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...logs];

    // removed HTTP filters

    if (filters.dateRange) {
      const now = new Date();
      const days = parseInt(filters.dateRange);
      const cutoffDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
      filtered = filtered.filter(
        (log) => new Date(log.created_at) >= cutoffDate
      );
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          (log.email && log.email.toLowerCase().includes(searchTerm)) ||
          (log.message && log.message.toLowerCase().includes(searchTerm))
      );
    }

    setFilteredLogs(filtered);
  };

  const generateAISummary = async () => {
    setSummaryLoading(true);
    try {
      // Simulate AI analysis
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const errorLogs = filteredLogs.filter((log) => log.status_code >= 400);
      const successLogs = filteredLogs.filter(
        (log) => log.status_code >= 200 && log.status_code < 300
      );

      const errorCounts = errorLogs.reduce((acc, log) => {
        acc[log.status_code] = (acc[log.status_code] || 0) + 1;
        return acc;
      }, {});

      const methodCounts = filteredLogs.reduce((acc, log) => {
        acc[log.http_method] = (acc[log.http_method] || 0) + 1;
        return acc;
      }, {});

      const commonErrors = Object.entries(errorCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3);

      const summary = {
        totalRequests: filteredLogs.length,
        successRate:
          filteredLogs.length > 0
            ? ((successLogs.length / filteredLogs.length) * 100).toFixed(1)
            : 0,
        errorRate:
          filteredLogs.length > 0
            ? ((errorLogs.length / filteredLogs.length) * 100).toFixed(1)
            : 0,
        commonErrors: commonErrors.map(([code, count]) => ({ code, count })),
        methodDistribution: methodCounts,
        recommendations: [],
      };

      // Generate recommendations based on error patterns
      if (summary.errorRate > 20) {
        summary.recommendations.push({
          type: "warning",
          message:
            "High error rate detected. Consider reviewing API endpoints and error handling.",
        });
      }

      if (errorCounts["404"] > 5) {
        summary.recommendations.push({
          type: "info",
          message:
            "Multiple 404 errors found. Check for broken links or missing endpoints.",
        });
      }

      if (errorCounts["500"] > 3) {
        summary.recommendations.push({
          type: "critical",
          message:
            "Server errors detected. Immediate attention required for backend stability.",
        });
      }

      if (summary.successRate > 95) {
        summary.recommendations.push({
          type: "success",
          message: "Excellent system performance! Keep up the good work.",
        });
      }

      setAiSummary(summary);
    } catch (error) {
      console.error("Failed to generate AI summary:", error);
    } finally {
      setSummaryLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSuccessPill = (success) =>
    success ? "text-green-700 bg-green-100" : "text-red-700 bg-red-100";

  const getMethodColor = (method) => {
    switch (method) {
      case "GET":
        return "bg-blue-100 text-blue-800";
      case "POST":
        return "bg-green-100 text-green-800";
      case "PUT":
        return "bg-yellow-100 text-yellow-800";
      case "DELETE":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Date Range Filter */}
          <div className="flex items-center space-x-2">
            <label className="font-medium text-white">Date Range</label>
            <select
              value={filters.dateRange}
              onChange={(e) =>
                setFilters({ ...filters, dateRange: e.target.value })
              }
              className="flex-1 px-1 rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">All Time</option>
              <option value="1">Last 24 hours</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          </div>

          {/* Search Filter */}
          <div className="flex items-center space-x-2">
            <label className="font-medium text-white">Search</label>
            <input
              type="text"
              placeholder="Search logs..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="flex-1 px-1 rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* AI Summary Section */}
      <div className="bg-gray-900 rounded-lg  p-6 mb-6">
        <div className="flex items-center justify-between mb-4 ">
          <h2 className="text-lg font-medium text-yellow-200">
            Transaction Summary
          </h2>
          <button
            onClick={generateAISummary}
            disabled={summaryLoading || filteredLogs.length === 0}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {summaryLoading ? "Analyzing..." : "Generate AI Summary"}
          </button>
        </div>

        {summaryLoading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="mt-2 text-sm text-gray-600">
              AI is analyzing transaction patterns...
            </p>
          </div>
        )}

        {aiSummary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {filteredLogs.length}
              </div>
              <div className="text-sm text-gray-500">Total Transactions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {filteredLogs.length
                  ? Math.round(
                      (filteredLogs.filter((l) => l.success).length /
                        filteredLogs.length) *
                        100
                    )
                  : 0}
                %
              </div>
              <div className="text-sm text-gray-500">Success Rate</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {filteredLogs.length
                  ? Math.round(
                      (filteredLogs.filter((l) => !l.success).length /
                        filteredLogs.length) *
                        100
                    )
                  : 0}
                %
              </div>
              <div className="text-sm text-gray-500">Error Rate</div>
            </div>
          </div>

         
        )}
      </div>

      {/* Logs Table */}
      <div className="bg-indigo-100 rounded-lg border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Monetary Transactions ({filteredLogs.length})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            <p className="mt-2 text-sm text-gray-600">Loading logs...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📋</div>
            <p>No logs found matching your filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-900">
              <thead className="bg-gray-900">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Message
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-indigo-50 divide-y divide-gray-200">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.email || "Anonymous"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {log.transaction_type || "investment"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ₹{Number(log.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                      {log.message || "—"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSuccessPill(
                          log.success
                        )}`}
                      >
                        {log.success ? "Success" : "Failed"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
