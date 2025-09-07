import React from "react";

export default function NavBar({
  onLogout,
  isAuthed,
  user,
  currentView,
  onViewChange,
  isAdmin,
}) {
  const userNavItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "products", label: "Products" },
    { id: "investment-history", label: "Investment History" },
    { id: "transaction-logs", label: "Transaction Logs" },
    { id: "profile", label: "Profile" },
  ];

  const adminNavItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "products", label: "Products" },
  ];

  const visibleNavItems = isAdmin ? adminNavItems : userNavItems;

  return (
    <header className="bg-gray-900 backdrop-blur text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-indigo-600 text-white font-bold">
            GI
          </span>
          <span className="text-lg font-semibold text-white">Grip Invest</span>
        </div>

        <nav className="flex items-center gap-4">
          {isAuthed ? (
            <>
              <div className="flex items-center gap-2 ">
                {visibleNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onViewChange(item.id)}
                    className={`px-3 py-1.5 rounded-md text-sm font-medium ${
                      currentView === item.id
                        ? "bg-indigo-100 text-indigo-700"
                        : "text-white-200 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={onLogout}
                  className="px-3 py-1.5 rounded-md text-sm font-medium bg-gray-900 text-white hover:bg-gray-800"
                >
                  Logout
                </button>
              </div>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
