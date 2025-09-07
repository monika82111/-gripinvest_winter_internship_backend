import React, { useState } from "react";
import { createInvestment } from "../utils/api";

export default function InvestModal({
  isOpen,
  onClose,
  product,
  onSuccess,
  userBalance,
}) {
  const [amount, setAmount] = useState("");
  const [investing, setInvesting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const investAmount = parseFloat(amount);

    if (!amount || isNaN(investAmount) || investAmount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    if (investAmount < product.min_investment) {
      setError(`Minimum investment amount is ₹${product.min_investment}`);
      return;
    }

    if (product.max_investment && investAmount > product.max_investment) {
      setError(`Maximum investment amount is ₹${product.max_investment}`);
      return;
    }

    if (userBalance && investAmount > userBalance) {
      setError("Insufficient balance");
      return;
    }

    setInvesting(true);

    try {
      const response = await createInvestment({
        product_id: product.id,
        amount: investAmount,
      });

      onSuccess(response.data);
      onClose();
      setAmount("");
    } catch (err) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to process investment";
      setError(errorMessage);
    } finally {
      setInvesting(false);
    }
  };

  const handleClose = () => {
    if (!investing) {
      setAmount("");
      setError("");
      onClose();
    }
  };

  const calculateExpectedReturn = () => {
    if (!amount || isNaN(parseFloat(amount))) return 0;
    const investAmount = parseFloat(amount);
    const annualReturn = (investAmount * product.annual_yield) / 100;
    const totalReturn = annualReturn * (product.tenure_months / 12);
    return investAmount + totalReturn;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Invest in {product.name}
            </h2>
            <button
              onClick={handleClose}
              disabled={investing}
              className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mb-6 p-1 bg-gray-100 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Annual Yield:</span>
                <span className="ml-2 font-semibold text-green-600">
                  {product.annual_yield}%
                </span>
              </div>
              <div>
                <span className="text-gray-600">Tenure:</span>
                <span className="ml-2 font-semibold">
                  {product.tenure_months} months
                </span>
              </div>
              <div>
                <span className="text-gray-600">Min Investment:</span>
                <span className="ml-2 font-semibold">
                  ₹{product.min_investment}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Max Investment:</span>
                <span className="ml-2 font-semibold">
                  ₹{product.max_investment || "No limit"}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label
                htmlFor="amount"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Investment Amount (₹)
              </label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min={product.min_investment}
                max={product.max_investment || undefined}
                step="0.01"
                disabled={investing}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100"
                required
              />
            </div>

            {amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0 && (
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <div className="text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Investment Amount:</span>
                    <span className="font-semibold">
                      ₹{parseFloat(amount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Expected Return:</span>
                    <span className="font-semibold text-green-600">
                      ₹{calculateExpectedReturn().toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between border-t pt-1 mt-1">
                    <span>Total Return:</span>
                    <span className="font-semibold text-blue-600">
                      ₹
                      {(
                        calculateExpectedReturn() - parseFloat(amount)
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={investing}
                className="flex-1 text-sm px-4 py-1 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={investing || !amount || parseFloat(amount) <= 0}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {investing ? "Processing..." : "Invest Now"}
              </button>
            </div>
          </form>

          <div className="mt-4 text-xs text-gray-500">
            <p>• Investment will be deducted from your balance immediately</p>
            <p>• Expected return is calculated using simple interest</p>
            <p>• Investment will mature in {product.tenure_months} months</p>
          </div>
        </div>
      </div>
    </div>
  );
}
