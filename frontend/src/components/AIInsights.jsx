import React, { useState } from "react";

export default function AIInsights({ portfolio, user, onGetRecommendations }) {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Simulate AI analysis
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const totalInvested = portfolio?.total_invested || 0;
      const activeInvestments =
        portfolio?.investments?.filter((inv) => inv.status === "active")
          .length || 0;
      const riskDistribution = portfolio?.risk_distribution || [];

      let aiInsights = [];

      // Risk analysis
      const highRiskPercentage =
        riskDistribution.find((r) => r.risk_level === "high")?.percentage || 0;
      const lowRiskPercentage =
        riskDistribution.find((r) => r.risk_level === "low")?.percentage || 0;

      if (highRiskPercentage > 60) {
        aiInsights.push({
          type: "warning",
          title: "High Risk Concentration",
          message:
            "Your portfolio is heavily weighted towards high-risk investments. Consider diversifying with some low-risk options for better balance.",
          icon: "⚠️",
        });
      } else if (lowRiskPercentage > 80) {
        aiInsights.push({
          type: "info",
          title: "Conservative Portfolio",
          message:
            "Your portfolio is very conservative. You might consider adding some moderate-risk investments for better growth potential.",
          icon: "💡",
        });
      }

      // Investment count analysis
      if (activeInvestments === 0) {
        aiInsights.push({
          type: "suggestion",
          title: "Start Investing",
          message:
            "You haven't made any investments yet. Consider starting with a low-risk product to begin building your portfolio.",
          icon: "🚀",
        });
      } else if (activeInvestments < 3) {
        aiInsights.push({
          type: "suggestion",
          title: "Diversify Your Portfolio",
          message:
            "Consider adding more investments across different risk levels and product types to reduce overall portfolio risk.",
          icon: "📊",
        });
      }

      // Balance analysis
      const balance = user?.balance || 0;
      if (balance > totalInvested * 2) {
        aiInsights.push({
          type: "opportunity",
          title: "Excess Cash",
          message:
            "You have significant cash reserves. Consider investing more to maximize your returns while maintaining some liquidity.",
          icon: "💰",
        });
      }

      // Market timing (simulated)
      const currentHour = new Date().getHours();
      if (currentHour >= 9 && currentHour <= 16) {
        aiInsights.push({
          type: "info",
          title: "Market Hours",
          message:
            "Markets are currently open. This might be a good time to review and adjust your investment strategy.",
          icon: "📈",
        });
      }

      setInsights(aiInsights);
    } catch (error) {
      console.error("Failed to generate insights:", error);
    } finally {
      setLoading(false);
    }
  };

  const getInsightColor = (type) => {
    switch (type) {
      case "warning":
        return "border-red-200 bg-red-50";
      case "info":
        return "border-blue-200 bg-blue-50";
      case "suggestion":
        return "border-yellow-200 bg-yellow-50";
      case "opportunity":
        return "border-green-200 bg-green-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  return (
    <div className="bg-indigo-100 rounded-lg  p-6 h-full flex flex-col ">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-medium text-gray-900">AI Insights</h2>
        <button
          onClick={generateInsights}
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-yellow-100 text-sm font-medium rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Analyzing..." : "Get Insights"}
        </button>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <p className="mt-2 text-sm text-gray-600">
            AI is analyzing your portfolio...
          </p>
        </div>
      )}

      {insights && insights.length > 0 && (
        <div className="space-y-3">
          {insights.map((insight, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border ${getInsightColor(
                insight.type
              )}`}
            >
              <div className="flex items-start">
                <span className="text-2xl mr-3">{insight.icon}</span>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">
                    {insight.title}
                  </h3>
                  <p className="text-sm text-gray-700">{insight.message}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {insights && insights.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🎯</div>
          <p>
            Your portfolio looks well-balanced! No specific recommendations at
            this time.
          </p>
        </div>
      )}

      {!insights && !loading && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🤖</div>
          <p>
            Click "Get Insights" to receive AI-powered portfolio analysis and
            recommendations.
          </p>
        </div>
      )}
    </div>
  );
}
