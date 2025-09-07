import React from "react";

export default function ProductFilters({
  filters,
  onFilterChange,
  onClearFilters,
}) {
  const investmentTypes = ["bond", "fd", "mf", "etf", "other"];
  const riskLevels = ["low", "moderate", "high"];
  const yieldRanges = [
    { label: "0-5%", min: 0, max: 5 },
    { label: "5-10%", min: 5, max: 10 },
    { label: "10-15%", min: 10, max: 15 },
    { label: "15%+", min: 15, max: 100 },
  ];

  return (
    <div className="bg-gray-800 rounded-lg  p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white">Filter Products</h3>
        <button
          onClick={onClearFilters}
          className="text-sm text-indigo-300 hover:text-yellow-200"
        >
          Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Investment Type Filter */}
        <div className="flex items-center space-x-2 ">
          <label className="font-medium text-indigo-100">
            Investment Type
          </label>
          <select
            value={filters.type || ""}
            onChange={(e) => onFilterChange("type", e.target.value)}
            className="flex-1 rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Types</option>
            {investmentTypes.map((type) => (
              <option key={type} value={type}>
                {type.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Level Filter */}
        <div className="flex items-center space-x-2">
          <label className="font-medium text-gray-200">
            Risk Level
          </label>
          <select
            value={filters.risk || ""}
            onChange={(e) => onFilterChange("risk", e.target.value)}
            className="flex-1 rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Risk Levels</option>
            {riskLevels.map((risk) => (
              <option key={risk} value={risk}>
                {risk.charAt(0).toUpperCase() + risk.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Yield Range Filter */}
        <div className="flex items-center space-x-2">
          <label className="font-medium text-gray-200">
            Annual Yield
          </label>
          <select
            value={filters.yieldRange || ""}
            onChange={(e) => {
              const range = yieldRanges.find((r) => r.label === e.target.value);
              onFilterChange(
                "yieldRange",
                range ? `${range.min}-${range.max}` : ""
              );
            }}
            className="flex-1 rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Yields</option>
            {yieldRanges.map((range) => (
              <option key={range.label} value={range.label}>
                {range.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {(filters.type || filters.risk || filters.yieldRange) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm text-gray-600">Active filters:</span>
            {filters.type && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Type: {filters.type.toUpperCase()}
                <button
                  onClick={() => onFilterChange("type", "")}
                  className="ml-1 text-indigo-600 hover:text-indigo-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.risk && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Risk:{" "}
                {filters.risk.charAt(0).toUpperCase() + filters.risk.slice(1)}
                <button
                  onClick={() => onFilterChange("risk", "")}
                  className="ml-1 text-indigo-600 hover:text-indigo-800"
                >
                  ×
                </button>
              </span>
            )}
            {filters.yieldRange && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                Yield: {filters.yieldRange}
                <button
                  onClick={() => onFilterChange("yieldRange", "")}
                  className="ml-1 text-indigo-600 hover:text-indigo-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
