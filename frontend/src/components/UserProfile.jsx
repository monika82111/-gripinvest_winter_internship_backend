import React, { useEffect, useState } from "react";
import { getMe, updateProfile } from "../utils/api";

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    risk_appetite: "moderate",
  });
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [recommendationsLoading, setRecommendationsLoading] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    setLoading(true);
    try {
      const res = await getMe();
      setUser(res.data);
      setForm({
        first_name: res.data.first_name || "",
        last_name: res.data.last_name || "",
        email: res.data.email || "",
        risk_appetite: res.data.risk_appetite || "moderate",
      });
    } catch (err) {
      alert(
        "Failed to load profile: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      await updateProfile(form);
      setUser({ ...user, ...form });
      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      setMessage(
        "Failed to update profile: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || "",
      risk_appetite: user.risk_appetite || "moderate",
    });
    setEditing(false);
    setMessage("");
  };

  const generateAIRecommendations = async () => {
    setRecommendationsLoading(true);
    try {
      // Simulate AI analysis based on user profile
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const recommendations = [];
      const riskAppetite = user?.risk_appetite || "moderate";

      // Risk appetite based recommendations
      if (riskAppetite === "low") {
        recommendations.push({
          type: "conservative",
          title: "Conservative Investment Strategy",
          description:
            "Based on your low risk appetite, consider focusing on government bonds, fixed deposits, and low-risk mutual funds for stable returns.",
          products: [
            "Government Bonds",
            "Bank Fixed Deposits",
            "Debt Mutual Funds",
          ],
        });
      } else if (riskAppetite === "moderate") {
        recommendations.push({
          type: "balanced",
          title: "Balanced Portfolio Approach",
          description:
            "Your moderate risk tolerance allows for a mix of stable and growth-oriented investments. Consider a 60-40 split between debt and equity.",
          products: [
            "Balanced Mutual Funds",
            "Corporate Bonds",
            "Large Cap Equity Funds",
          ],
        });
      } else {
        recommendations.push({
          type: "aggressive",
          title: "Growth-Focused Strategy",
          description:
            "With your high risk appetite, you can consider equity funds, ETFs, and growth-oriented investments for higher potential returns.",
          products: [
            "Equity Mutual Funds",
            "ETFs",
            "Small Cap Funds",
            "Sectoral Funds",
          ],
        });
      }

      // General recommendations
      recommendations.push({
        type: "diversification",
        title: "Portfolio Diversification",
        description:
          "Consider diversifying across different asset classes and sectors to reduce overall portfolio risk.",
        products: [
          "Multi-Asset Funds",
          "International Funds",
          "Commodity Funds",
        ],
      });

      recommendations.push({
        type: "tax",
        title: "Tax-Saving Investments",
        description:
          "Maximize your tax benefits with ELSS funds and other tax-saving instruments under Section 80C.",
        products: ["ELSS Funds", "PPF", "NPS", "Tax-Saving Fixed Deposits"],
      });

      setAiRecommendations(recommendations);
    } catch (error) {
      console.error("Failed to generate recommendations:", error);
    } finally {
      setRecommendationsLoading(false);
    }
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

  const getRecommendationIcon = (type) => {
    switch (type) {
      case "conservative":
        return "🛡️";
      case "balanced":
        return "⚖️";
      case "aggressive":
        return "🚀";
      case "diversification":
        return "📊";
      case "tax":
        return "💰";
      default:
        return "💡";
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
   

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Information */}
        <div className="bg-white rounded-lg  p-6">
          <div className="flex items-center justify-between mb-4 border-b border-gray-900 ">
            <h2 className="text-lg font-medium text-gray-900">
              Profile Information
            </h2>
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
              >
                Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Risk Appetite
                </label>
                <select
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.risk_appetite}
                  onChange={(e) =>
                    setForm({ ...form, risk_appetite: e.target.value })
                  }
                >
                  <option value="low">Low Risk</option>
                  <option value="moderate">Moderate Risk</option>
                  <option value="high">High Risk</option>
                </select>
              </div>

              {message && (
                <div
                  className={`p-3 rounded-lg text-sm ${
                    message.includes("successfully")
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {message}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <p className="text-gray-900">
                  {user?.first_name} {user?.last_name}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <p className="text-gray-900">{user?.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Risk Appetite
                </label>
                <span
                  className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRiskColor(
                    user?.risk_appetite
                  )}`}
                >
                  {user?.risk_appetite?.charAt(0).toUpperCase() +
                    user?.risk_appetite?.slice(1)}{" "}
                  Risk
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Account Balance
                </label>
                <p className="text-gray-900">
                  ₹{user?.balance?.toLocaleString() || 0}
                </p>
              </div>
              
            </div>
          )}
        </div>

        {/* AI Recommendations */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-gray-900">
              AI Recommendations
            </h2>
            <button
              onClick={generateAIRecommendations}
              disabled={recommendationsLoading}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50"
            >
              {recommendationsLoading ? "Analyzing..." : "Get Recommendations"}
            </button>
          </div>

          {recommendationsLoading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-sm text-gray-600">
                AI is analyzing your profile...
              </p>
            </div>
          )}

          {aiRecommendations && (
            <div className="space-y-4">
              {aiRecommendations.map((rec, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-start">
                    <span className="text-2xl mr-3">
                      {getRecommendationIcon(rec.type)}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 mb-1">
                        {rec.title}
                      </h3>
                      <p className="text-sm text-gray-700 mb-2">
                        {rec.description}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {rec.products.map((product, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs rounded-full"
                          >
                            {product}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!aiRecommendations && !recommendationsLoading && (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🤖</div>
              <p>
                Click "Get Recommendations" to receive personalized investment
                advice based on your profile.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
