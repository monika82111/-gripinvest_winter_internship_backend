import React, { useEffect, useState } from "react";
import { getPortfolio, getMe } from "../utils/api";

export default function InvestmentHistory() {
  const [portfolio, setPortfolio] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedInvestment, setSelectedInvestment] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

const loadData = async () => {
  setLoading(true);
  try {
    const userRes = await getMe();
    setUser(userRes.data);

    const portfolioRes = await getPortfolio(userRes.data.id);

    // 🔹 Convert string amounts into numbers
    const investments = (portfolioRes.data.investments || []).map((inv) => ({
      ...inv,
      amount: Number(inv.amount) || 0,
      expected_return: Number(inv.expected_return) || 0,
    }));

    setPortfolio({
      ...portfolioRes.data,
      investments,
    });
  } catch (err) {
    alert(
      "Failed to load investment history: " +
        (err?.response?.data?.message || err.message)
    );
  } finally {
    setLoading(false);
  }
};


  const formatCurrency = (amount) => {
    const num = Number(amount);
    const safe = Number.isFinite(num) ? num : 0;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(safe);
  };

  const formatDate = (dateString) => {
    const d = new Date(dateString);
    if (Number.isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "text-green-600 bg-green-100";
      case "matured":
        return "text-blue-600 bg-blue-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "active":
        return "🟢";
      case "matured":
        return "🔵";
      case "cancelled":
        return "🔴";
      default:
        return "⚪";
    }
  };

  const calculateDaysRemaining = (maturityDate) => {
    const today = new Date();
    const maturity = new Date(maturityDate);
    if (Number.isNaN(maturity.getTime())) return 0;
    const diffTime = maturity.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getProgressPercentage = (investedDate, maturityDate) => {
    const today = new Date();
    const invested = new Date(investedDate);
    const maturity = new Date(maturityDate);
    if (Number.isNaN(invested.getTime()) || Number.isNaN(maturity.getTime())) {
      return 0;
    }
    const totalDays =
      (maturity.getTime() - invested.getTime()) / (1000 * 60 * 60 * 24);
    if (totalDays <= 0) return 0;
    const elapsedDays =
      (today.getTime() - invested.getTime()) / (1000 * 60 * 60 * 24);
    return Math.min(100, Math.max(0, (elapsedDays / totalDays) * 100));
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-gray-600">Loading investment history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-indigo-100 rounded-lg border border-gray-800 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-blue-600 text-lg">💰</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Invested</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(portfolio?.total_invested || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-indigo-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-green-600 text-lg">📈</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Active Investments</p>
              <p className="text-lg font-semibold text-gray-900">
                {portfolio?.investments?.filter(
                  (inv) => inv.status === "active"
                ).length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-indigo-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-purple-600 text-lg">🎯</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Expected Returns</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(
                  (portfolio?.investments || []).reduce((sum, inv) => {
                    const expected = Number(inv?.expected_return ?? 0);
                    const safeSum = Number(sum ?? 0);
                    return safeSum + (Number.isFinite(expected) ? expected : 0);
                  }, 0)
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-indigo-100 rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-yellow-600 text-lg">📊</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Total Investments</p>
              <p className="text-lg font-semibold text-gray-900">
                {portfolio?.investments?.length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Investment List */}
      <div className="bg-indigo-50 rounded-lg overflow-hidden">
        <div className="px-6 py-4 bg-gray-900 border-b border-gray-800">
          <h2 className="text-lg text-white font-medium ">All Investments</h2>
        </div>

        {portfolio?.investments?.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📈</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No investments yet
            </h3>
            <p className="text-gray-600">
              Start investing to see your portfolio here
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-900">
            {portfolio?.investments?.map((investment) => (
              <div key={investment.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">
                        {investment.name}
                      </h3>
                      <span
                        className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          investment.status
                        )}`}
                      >
                        {getStatusIcon(investment.status)} {investment.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Amount Invested</p>
                        <p className="font-medium text-gray-900">
                          {formatCurrency(investment.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Expected Return</p>
                        <p className="font-medium text-green-600">
                          {formatCurrency(investment.expected_return)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Invested Date</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(investment.invested_at)}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Total Value</p>
                        <p className="font-medium text-blue-600">
                          {formatCurrency(
                            Number(investment.amount ?? 0) +
                              (Number.isFinite(
                                Number(investment.expected_return)
                              )
                                ? Number(investment.expected_return)
                                : 0)
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar for Active Investments */}
                    {investment.status === "active" &&
                      investment.maturity_date && (
                        <div className="mt-4">
                          <div className="flex justify-between text-xs text-gray-600 mb-1">
                            <span>Progress to Maturity</span>
                            <span>
                              {Math.round(
                                getProgressPercentage(
                                  investment.invested_at,
                                  investment.maturity_date
                                )
                              )}
                              %
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${getProgressPercentage(
                                  investment.invested_at,
                                  investment.maturity_date
                                )}%`,
                              }}
                            ></div>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {calculateDaysRemaining(investment.maturity_date)}{" "}
                            days remaining
                          </p>
                        </div>
                      )}
                  </div>

                  <div className="ml-4">
                    <button
                      onClick={() => setSelectedInvestment(investment)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Investment Detail Modal */}
      {selectedInvestment && (
        <div className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Investment Details
                </h2>
                <button
                  onClick={() => setSelectedInvestment(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Product Name</p>
                    <p className="font-medium text-gray-900">
                      {selectedInvestment.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Status</p>
                    <span
                      className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                        selectedInvestment.status
                      )}`}
                    >
                      {getStatusIcon(selectedInvestment.status)}{" "}
                      {selectedInvestment.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Amount Invested</p>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(selectedInvestment.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Expected Return</p>
                    <p className="font-medium text-green-600">
                      {formatCurrency(selectedInvestment.expected_return)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Invested Date</p>
                    <p className="font-medium text-gray-900">
                      {formatDate(selectedInvestment.invested_at)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Maturity Date</p>
                    <p className="font-medium text-gray-900">
                      {selectedInvestment.maturity_date
                        ? formatDate(selectedInvestment.maturity_date)
                        : "N/A"}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600">
                    Total Value at Maturity
                  </p>
                  <p className="text-lg font-semibold text-blue-600">
                    {formatCurrency(
                      selectedInvestment.amount +
                        (selectedInvestment.expected_return || 0)
                    )}
                  </p>
                </div>

                {selectedInvestment.status === "active" &&
                  selectedInvestment.maturity_date && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        Investment Progress
                      </p>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-indigo-600 h-3 rounded-full transition-all duration-300"
                          style={{
                            width: `${getProgressPercentage(
                              selectedInvestment.invested_at,
                              selectedInvestment.maturity_date
                            )}%`,
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {calculateDaysRemaining(
                          selectedInvestment.maturity_date
                        )}{" "}
                        days remaining to maturity
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
