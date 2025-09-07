import React, { useEffect, useState } from "react";
import Login from "./components/Auth/Login";
import Signup from "./components/Auth/Signup";
import Dashboard from "./components/Dashboard";
import EnhancedDashboard from "./components/EnhancedDashboard";
import InvestmentHistory from "./components/InvestmentHistory";
import ProductsPage from "./components/ProductsPage";
import TransactionLogs from "./components/TransactionLogs";
import UserProfile from "./components/UserProfile";
import ProductDetail from "./components/ProductDetail";
import ProductManagement from "./components/Admin/ProductManagement";
import InvestmentMonitoring from "./components/Admin/InvestmentMonitoring";
import NavBar from "./components/NavBar";
import { getMe } from "./utils/api";

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState("signup");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      setToken(t);
      loadUser();
    }
  }, []);

  const loadUser = async () => {
    try {
      const res = await getMe();
      setUser(res.data);
    } catch (err) {
      console.error("Failed to load user:", err);
    }
  };

  const handleSetToken = (t) => {
    setToken(t);
    localStorage.setItem("token", t);
    loadUser();
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setCurrentView("login");
  };

  const isAdmin = user?.role === "admin";

  const renderContent = () => {
    if (!token) {
      switch (currentView) {
        case "login":
          return (
            <Login
              setToken={handleSetToken}
              onSwitchToSignup={() => setCurrentView("signup")}
            />
          );
        case "signup":
          return <Signup onSwitchToLogin={() => setCurrentView("login")} />;
        default:
          return (
            <Login
              setToken={handleSetToken}
              onSwitchToSignup={() => setCurrentView("signup")}
            />
          );
      }
    }

    switch (currentView) {
      case "dashboard":
        return (
          <EnhancedDashboard
            token={token}
            onProductClick={(productId) => {
              setSelectedProduct(productId);
              setCurrentView("product-detail");
            }}
          />
        );
      case "investment-history":
        return <InvestmentHistory />;
      case "products":
        return (
          <ProductsPage
            onProductClick={(productId) => {
              setSelectedProduct(productId);
              setCurrentView("product-detail");
            }}
            onInvest={(productId) => {
              // This is now handled by the InvestModal in ProductsPage
              // No need for window.prompt/alert anymore
            }}
          />
        );
      case "transaction-logs":
        return <TransactionLogs />;
      case "profile":
        return <UserProfile />;
      case "product-detail":
        return (
          <ProductDetail
            productId={selectedProduct}
            onBack={() => setCurrentView("dashboard")}
          />
        );
      case "admin-products":
        return <ProductManagement />;
      case "admin-monitoring":
        return <InvestmentMonitoring />;
      default:
        return (
          <EnhancedDashboard
            token={token}
            onProductClick={(productId) => {
              setSelectedProduct(productId);
              setCurrentView("product-detail");
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-800 ">
      <NavBar
        onLogout={handleLogout}
        isAuthed={!!token}
        user={user}
        currentView={currentView}
        onViewChange={setCurrentView}
        isAdmin={isAdmin}
      />
      <div className="py-4">{renderContent()}</div>
    </div>
  );
}

export default App;
