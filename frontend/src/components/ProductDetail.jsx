import React, { useEffect, useState } from "react";
import { getProducts, createInvestment, getMe } from "../utils/api";

export default function ProductDetail({ productId, onBack }) {
  const [product, setProduct] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [investing, setInvesting] = useState(false);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, [productId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsRes, userRes] = await Promise.all([
        getProducts(),
        getMe(),
      ]);
      const foundProduct = productsRes.data.find((p) => p.id === productId);
      if (foundProduct) {
        setProduct(foundProduct);
      } else {
        setMessage("Product not found");
      }
      setUser(userRes.data);
    } catch (err) {
      setMessage(
        "Failed to load data: " + (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInvest = async (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      setMessage("Please enter a valid amount");
      return;
    }

    const investAmount = parseFloat(amount);
    if (investAmount < product.min_investment) {
      setMessage(`Minimum investment is ₹${product.min_investment}`);
      return;
    }
    if (product.max_investment && investAmount > product.max_investment) {
      setMessage(`Maximum investment is ₹${product.max_investment}`);
      return;
    }
    if (investAmount > user.balance) {
      setMessage("Insufficient balance");
      return;
    }

    setInvesting(true);
    setMessage("");
    try {
      const res = await createInvestment({
        product_id: productId,
        amount: investAmount,
      });
      setMessage(
        `Success! Investment of ₹${investAmount} created. Expected return: ₹${res.data.expected_return}`
      );
      setAmount("");
      // Update user balance
      setUser({ ...user, balance: user.balance - investAmount });
    } catch (err) {
      setMessage(err?.response?.data?.message || "Investment failed");
    } finally {
      setInvesting(false);
    }
  };

  const calculateExpectedReturn = (amount) => {
    if (!amount || isNaN(amount) || !product) return 0;
    const years = product.tenure_months / 12;
    return (parseFloat(amount) * (product.annual_yield / 100) * years).toFixed(
      2
    );
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case "low":
        return "text-green-600 bg-green-100";
      case "moderate":
        return "text-yellow-600 bg-yellow-100";
      case "high":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-gray-600">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <p className="text-gray-600">{message}</p>
          <button
            onClick={onBack}
            className="mt-4 text-indigo-600 hover:text-indigo-800"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="mb-6 text-indigo-100 hover:text-yellow-200 flex items-center"
      >
        ← Back to Dashboard
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Details */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {product.name}
          </h1>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Type</span>
              <span className="text-sm text-gray-900 capitalize">
                {product.investment_type}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Risk Level
              </span>
              <span
                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(
                  product.risk_level
                )}`}
              >
                {product.risk_level}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Annual Yield
              </span>
              <span className="text-lg font-semibold text-green-600">
                {product.annual_yield}%
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Tenure</span>
              <span className="text-sm text-gray-900">
                {product.tenure_months} months
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Min Investment
              </span>
              <span className="text-sm text-gray-900">
                ₹{product.min_investment}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Max Investment
              </span>
              <span className="text-sm text-gray-900">
                {product.max_investment
                  ? `₹${product.max_investment}`
                  : "No limit"}
              </span>
            </div>
          </div>

          {product.description && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Description
              </h3>
              <p className="text-sm text-gray-700">{product.description}</p>
            </div>
          )}
        </div>

        {/* Investment Form */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Make Investment
          </h2>

          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Available Balance</span>
              <span className="font-medium">₹{user?.balance || 0}</span>
            </div>
          </div>

          <form onSubmit={handleInvest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Investment Amount (₹)
              </label>
              <input
                type="number"
                required
                min={product.min_investment}
                max={product.max_investment || user?.balance}
                step="0.01"
                className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Min: ₹${product.min_investment}`}
              />
            </div>

            {amount && !isNaN(amount) && parseFloat(amount) > 0 && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expected Return:</span>
                    <span className="font-medium text-blue-600">
                      ₹{calculateExpectedReturn(amount)}
                    </span>
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-gray-600">
                      Total Value at Maturity:
                    </span>
                    <span className="font-medium text-blue-600">
                      ₹
                      {(
                        parseFloat(amount) +
                        parseFloat(calculateExpectedReturn(amount))
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {message && (
              <div
                className={`p-3 rounded-lg text-sm ${
                  message.includes("Success")
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={investing || !amount || parseFloat(amount) <= 0}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {investing ? "Processing..." : "Invest Now"}
            </button>
          </form>

          <div className="mt-6 text-xs text-gray-500">
            <p>• Investment will be deducted from your balance immediately</p>
            <p>• Expected return is calculated using simple interest</p>
            <p>• Investment will mature in {product.tenure_months} months</p>
          </div>
        </div>
      </div>
    </div>
  );
}
