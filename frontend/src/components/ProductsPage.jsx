import React, { useEffect, useState } from "react";
import { getProducts, getRecommendations } from "../utils/api";
import ProductFilters from "./ProductFilters";
import InvestModal from "./InvestModal";

export default function ProductsPage({ onProductClick, onInvest }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    type: "",
    risk: "",
    yieldRange: "",
  });
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [investModal, setInvestModal] = useState({
    isOpen: false,
    product: null,
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [products, filters]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      setProducts(res.data);
    } catch (err) {
      alert(
        "Failed to load products: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      const res = await getRecommendations();
      setRecommendations(res.data.products || []);
      setShowRecommendations(true);
    } catch (err) {
      alert(
        "Failed to load recommendations: " +
          (err?.response?.data?.message || err.message)
      );
    }
  };

  const applyFilters = () => {
    let filtered = [...products];

    if (filters.type) {
      filtered = filtered.filter(
        (product) => product.investment_type === filters.type
      );
    }

    if (filters.risk) {
      filtered = filtered.filter(
        (product) => product.risk_level === filters.risk
      );
    }

    if (filters.yieldRange) {
      const [min, max] = filters.yieldRange.split("-").map(Number);
      filtered = filtered.filter((product) => {
        const yield_val = product.annual_yield;
        return yield_val >= min && yield_val <= max;
      });
    }

    setFilteredProducts(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ type: "", risk: "", yieldRange: "" });
  };

  const handleInvest = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setInvestModal({ isOpen: true, product });
    }
  };

  const handleInvestmentSuccess = (investmentData) => {
    // Could trigger a refresh or show success message
    console.log("Investment successful:", investmentData);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case "low":
        return "bg-green-100 text-green-800";
      case "moderate":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "bond":
        return "🏛️";
      case "fd":
        return "🏦";
      case "mf":
        return "📈";
      case "etf":
        return "📊";
      default:
        return "💼";
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 ">
      {/* Filters */}
      <ProductFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearFilters={clearFilters}
      />

      {/* AI Recommendations Section */}
      <div className="bg-gray-900 rounded-lg  p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-medium text-yellow-200">
            AI-Powered Recommendations
          </h2>
          <button
            onClick={loadRecommendations}
            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700"
          >
            Get AI Recommendations
          </button>
        </div>

        {showRecommendations && recommendations.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((product) => (
              <div
                key={product.id}
                className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-indigo-600">✨</span>
                  <h3 className="text-base font-semibold text-gray-900">
                    {product.name}
                  </h3>
                </div>
                <p className="text-sm text-gray-600 capitalize">
                  {getTypeIcon(product.investment_type)}{" "}
                  {product.investment_type}
                </p>
                <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
                  <span>Yield: {product.annual_yield}%</span>
                  <span>Tenure: {product.tenure_months}m</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(
                      product.risk_level
                    )}`}
                  >
                    {product.risk_level} risk
                  </span>
                  <span className="text-gray-600">
                    ₹{product.min_investment} - ₹{product.max_investment || "∞"}
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => onProductClick && onProductClick(product.id)}
                    className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleInvest(product.id)}
                    className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
                  >
                    Invest
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showRecommendations && recommendations.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🤖</div>
            <p>No personalized recommendations available at this time.</p>
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div className="bg-gray-900 rounded-lg  p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-white">
            All Products ({filteredProducts.length})
          </h2>
          <div className="text-sm text-gray-600">
            Showing {filteredProducts.length} of {products.length} products
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            <p className="mt-2 text-sm text-gray-600">Loading products...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">🔍</div>
            <p>No products found matching your filters</p>
            <button
              onClick={clearFilters}
              className="mt-2 text-indigo-600 hover:text-indigo-800 text-sm"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-lg border border-gray-200 bg-indigo-50 p-4 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {product.name}
                  </h3>
                  <span className="text-2xl">
                    {getTypeIcon(product.investment_type)}
                  </span>
                </div>

                <p className="text-sm text-gray-600 capitalize mb-3">
                  {product.investment_type}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Annual Yield</span>
                    <span className="font-medium text-green-600">
                      {product.annual_yield}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tenure</span>
                    <span className="font-medium">
                      {product.tenure_months} months
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Investment Range</span>
                    <span className="font-medium">
                      ₹{product.min_investment} - ₹
                      {product.max_investment || "∞"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(
                      product.risk_level
                    )}`}
                  >
                    {product.risk_level} risk
                  </span>
                  <span className="text-xs text-gray-500">
                    Min: {formatCurrency(product.min_investment)}
                  </span>
                </div>

                {product.description && (
                  <p className="text-xs text-gray-600 mb-4 line-clamp-2">
                    {product.description}
                  </p>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => onProductClick && onProductClick(product.id)}
                    className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleInvest(product.id)}
                    className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
                  >
                    Invest
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Investment Modal */}
        <InvestModal
          isOpen={investModal.isOpen}
          onClose={() => setInvestModal({ isOpen: false, product: null })}
          product={investModal.product}
          onSuccess={handleInvestmentSuccess}
        />
      </div>
    </div>
  );
}
