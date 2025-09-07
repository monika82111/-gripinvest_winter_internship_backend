import React, { useEffect, useState } from "react";
import {
  getProducts,
  createInvestment,
  getMe,
  getPortfolio,
  getRecommendations,
} from "../utils/api";
import AIInsights from "./AIInsights";
import AdminDashboard from "./AdminDashboard";
import InvestModal from "./InvestModal";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function EnhancedDashboard({ token, onProductClick }) {
  const [products, setProducts] = useState([]);
  const [me, setMe] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [recs, setRecs] = useState([]);
  const [investModal, setInvestModal] = useState({
    isOpen: false,
    product: null,
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [meRes, prodRes, recRes] = await Promise.all([
        getMe(),
        getProducts(token),
        getRecommendations(),
      ]);
      if (!mounted) return;
      setMe(meRes.data);
      setProducts(prodRes.data);
      setRecs(recRes.data.products || []);
      const pf = await getPortfolio(meRes.data.id);
      if (!mounted) return;
      setPortfolio(pf.data);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleInvest = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setInvestModal({ isOpen: true, product });
    }
  };

  const handleInvestmentSuccess = async (investmentData) => {
    // Reload portfolio data
    if (me?.id) {
      const pf = await getPortfolio(me.id);
      setPortfolio(pf.data);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Risk distribution data for visualization
  const riskDistribution = portfolio?.risk_distribution || [];
  const totalInvested = portfolio?.total_invested || 0;

  // Portfolio allocation data
  const portfolioAllocation =
    portfolio?.investments?.map((inv) => ({
      name: inv.name,
      value: Number(inv.amount),
      percentage: totalInvested
        ? ((Number(inv.amount) / totalInvested) * 100).toFixed(1)
        : 0,
    })) || [];

  // If user is admin, show admin dashboard
  if (me?.role === "admin") {
    return <AdminDashboard />;
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-8 ">
      {/* Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl  bg-indigo-100 p-4 shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-blue-600 text-lg">💰</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Portfolio Value</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(portfolio?.total_invested || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl  bg-indigo-100 p-4 shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-green-600 text-lg">💳</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Available Balance</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(me?.balance || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl  bg-indigo-100 p-4 shadow">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-purple-600 text-lg">📈</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Active Investments</p>
              <p className="text-xl font-bold text-gray-900">
                {portfolio?.investments?.filter(
                  (inv) => inv.status === "active"
                ).length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl  bg-indigo-100 p-4 shadow">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <span className="text-yellow-600 text-lg">🎯</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-gray-600">Expected Returns</p>
              <p className="text-xl font-bold text-gray-900">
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
      </section>

      {/* Charts and AI Insights Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8  items-stretch">
        {/* Risk Distribution Chart */}
        <div className="bg-indigo-100 rounded-lg p-4 h-full">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Risk Distribution
          </h2>

          {riskDistribution.length > 0 ? (
            <div className="w-full h-[calc(100%-2rem)]">
              {/* Fill remaining space below header */}
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={riskDistribution}
                  margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                >
                  <XAxis dataKey="risk_level" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="percentage">
                    {riskDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.risk_level === "low"
                            ? "#4ade80" // green
                            : entry.risk_level === "moderate"
                            ? "#facc15" // yellow
                            : "#f87171" // red
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📊</div>
              <p>No investments yet</p>
            </div>
          )}
        </div>

        {/* Portfolio Allocation Chart */}
        <div className="bg-indigo-100 rounded-lg p-4 h-full">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Portfolio Allocation
          </h2>

          {portfolioAllocation.length > 0 ? (
            <div className="w-full h-[calc(100%-2rem)]">
              {/* take remaining height after header */}
              <ResponsiveContainer width="100%" height="100%">
                <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                  <Pie
                    data={portfolioAllocation}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="70%" // % makes it scale with container
                    label={({ name, percent }) =>
                      `${name} (${(percent * 100).toFixed(0)}%)`
                    }
                  >
                    {portfolioAllocation.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={`hsl(${
                          (index / portfolioAllocation.length) * 360
                        }, 70%, 50%)`}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) =>
                      new Intl.NumberFormat("en-IN", {
                        style: "currency",
                        currency: "INR",
                      }).format(value)
                    }
                  />
                  <Legend
                    layout="horizontal"
                    verticalAlign="bottom"
                    align="center"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🥧</div>
              <p>No portfolio data</p>
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="lg:col-span-1 h-full">
          <AIInsights portfolio={portfolio} user={me} />
        </div>
      </section>

      {/* Products Section */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-white mb-3">
          Available Products
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <h3 className="text-base font-semibold text-gray-900">
                {p.name}
              </h3>
              <p className="text-sm text-gray-600 capitalize">
                {p.investment_type}
              </p>
              <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
                <span>Yield: {p.annual_yield}%</span>
                <span>Tenure: {p.tenure_months}m</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    p.risk_level === "low"
                      ? "bg-green-100 text-green-800"
                      : p.risk_level === "moderate"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {p.risk_level} risk
                </span>
                <span className="text-gray-600">
                  ₹{p.min_investment} - ₹{p.max_investment || "∞"}
                </span>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onProductClick && onProductClick(p.id)}
                  className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleInvest(p.id)}
                  className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
                >
                  Invest
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recommendations Section */}
      <section className="mt-10">
        <h2 className="text-xl font-medium text-yellow-200 mb-3">
          Recommended for you
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recs.map((p) => (
            <div
              key={p.id}
              className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-indigo-600">✨</span>
                <h3 className="text-base font-semibold text-gray-900">
                  {p.name}
                </h3>
              </div>
              <p className="text-sm text-gray-600 capitalize">
                {p.risk_level} risk
              </p>
              <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
                <span>Yield: {p.annual_yield}%</span>
                <span>Tenure: {p.tenure_months}m</span>
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => onProductClick && onProductClick(p.id)}
                  className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
                >
                  View Details
                </button>
                <button
                  onClick={() => handleInvest(p.id)}
                  className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
                >
                  Invest
                </button>
              </div>
            </div>
          ))}
          {recs.length === 0 && (
            <p className="text-sm text-gray-600">No recommendations yet.</p>
          )}
        </div>
      </section>

      {/* Investment Modal */}
      <InvestModal
        isOpen={investModal.isOpen}
        onClose={() => setInvestModal({ isOpen: false, product: null })}
        product={investModal.product}
        onSuccess={handleInvestmentSuccess}
        userBalance={me?.balance}
      />
    </main>
  );
}
