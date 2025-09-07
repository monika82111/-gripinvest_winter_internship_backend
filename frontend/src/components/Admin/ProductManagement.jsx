import React, { useEffect, useState } from "react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../utils/api";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");


  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    investment_type: "bond",
    tenure_months: 12,
    annual_yield: 0,
    risk_level: "moderate",
    min_investment: 1000,
    max_investment: 100000,
    description: "",
  });

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
        setErrorMessage("");
      }, 3000); // 3 seconds

      return () => clearTimeout(timer); // cleanup if message changes/unmounts
    }
  }, [successMessage, errorMessage]);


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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
     setSuccessMessage("");
     setErrorMessage("");
    try {
      if (editing) {
        await updateProduct(editing.id, form);
        setProducts(
          products.map((p) => (p.id === editing.id ? { ...p, ...form } : p))
        );
        setEditing(null);
         setSuccessMessage("Product updated successfully ✅");
      } else {
        const res = await createProduct(form);
        setProducts([...products, { ...form, id: res.data.id }]);
         setSuccessMessage("Product created successfully ✅");
      }
      setForm({
        name: "",
        investment_type: "bond",
        tenure_months: 12,
        annual_yield: 0,
        risk_level: "moderate",
        min_investment: 1000,
        max_investment: 100000,
        description: "",
      });
    } catch (err) {
      alert(
        "Failed to save product: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);

    }
  };

  const handleEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      investment_type: product.investment_type,
      tenure_months: product.tenure_months,
      annual_yield: product.annual_yield,
      risk_level: product.risk_level,
      min_investment: product.min_investment,
      max_investment: product.max_investment,
      description: product.description || "",
    });
  };
  

  const handleDelete = async (id) => {
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");
    try {
      await deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
       setSuccessMessage("Product deleted successfully 🗑️");
    } catch (err) {
      setErrorMessage(
        "Failed to delete product: " +
          (err?.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
     

    }
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({
      name: "",
      investment_type: "bond",
      tenure_months: 12,
      annual_yield: 0,
      risk_level: "moderate",
      min_investment: 1000,
      max_investment: 100000,
      description: "",
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="bg-indigo-50 rounded-lg border border-yellow-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {editing ? "Edit Product" : "Add New Product"}
          </h2>
          {successMessage && (
          <div className="mb-4 p-2 rounded-md bg-green-100  text-green-800 text-sm">
            {successMessage}
          </div>
          )}
          {errorMessage && (
            <div className="mb-4 p-2 rounded-md bg-red-100  text-red-800 text-sm">
              {errorMessage}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                type="text"
                required
                className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type
                </label>
                <select
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.investment_type}
                  onChange={(e) =>
                    setForm({ ...form, investment_type: e.target.value })
                  }
                >
                  <option value="bond">Bond</option>
                  <option value="fd">Fixed Deposit</option>
                  <option value="mf">Mutual Fund</option>
                  <option value="etf">ETF</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Risk Level
                </label>
                <select
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.risk_level}
                  onChange={(e) =>
                    setForm({ ...form, risk_level: e.target.value })
                  }
                >
                  <option value="low">Low</option>
                  <option value="moderate">Moderate</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tenure (months)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.tenure_months}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tenure_months: parseInt(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Annual Yield (%)
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0"
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.annual_yield}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      annual_yield: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Investment (₹)
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.min_investment}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      min_investment: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Investment (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={form.max_investment}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      max_investment: parseFloat(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                rows="3"
                className="w-full rounded-md border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? "Saving..." : editing ? "Update" : "Create"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Products List */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Products ({products.length})
          </h2>
          <div className="space-y-3 max-h-96 overflow-y-auto ">
            {products.map((product) => (
              <div
                key={product.id}
                className="border border-gray-200 bg-indigo-50 rounded-lg p-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600 capitalize">
                      {product.investment_type}
                    </p>
                    <div className="flex gap-4 text-xs text-gray-500 mt-1">
                      <span>{product.annual_yield}% yield</span>
                      <span>{product.tenure_months}m tenure</span>
                      <span className="capitalize">
                        {product.risk_level} risk
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      ₹{product.min_investment} - ₹
                      {product.max_investment || "∞"}
                    </div>
                  </div>
                  <div className="flex gap-1 ml-2">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-800 text-sm ml-2"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="text-gray-500 text-center py-4">
                No products found
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
