// import React, { useEffect, useState } from "react";
// import {
//   getProducts,
//   createInvestment,
//   getMe,
//   getPortfolio,
//   getRecommendations,
// } from "../utils/api";

// export default function Dashboard({ token, onProductClick }) {
//   const [products, setProducts] = useState([]);
//   const [me, setMe] = useState(null);
//   const [portfolio, setPortfolio] = useState(null);
//   const [recs, setRecs] = useState([]);

//   useEffect(() => {
//     let mounted = true;
//     (async () => {
//       const [meRes, prodRes, recRes] = await Promise.all([
//         getMe(),
//         getProducts(token),
//         getRecommendations(),
//       ]);
//       if (!mounted) return;
//       setMe(meRes.data);
//       setProducts(prodRes.data);
//       setRecs(recRes.data.products || []);
//       const pf = await getPortfolio(meRes.data.id);
//       if (!mounted) return;
//       setPortfolio(pf.data);
//     })();
//     return () => {
//       mounted = false;
//     };
//   }, []);

//   const handleInvest = async (productId) => {
//     const amtStr = window.prompt("Enter amount to invest");
//     if (!amtStr) return;
//     const amount = Number(amtStr);
//     if (!Number.isFinite(amount) || amount <= 0) {
//       window.alert("Please enter a valid amount");
//       return;
//     }
//     try {
//       const res = await createInvestment({ product_id: productId, amount });
//       window.alert(`Success! Expected return: ${res.data.expected_return}`);
//     } catch (e) {
//       const msg =
//         e?.response?.data?.message ||
//         e?.response?.data?.error ||
//         "Failed to invest";
//       window.alert(msg);
//     }
//   };

//   return (
//     <main className="max-w-6xl mx-auto px-4 py-8 border border-yellow-700">
     

//       <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//           <p className="text-sm text-gray-600">Portfolio value</p>
//           <p className="text-2xl font-bold text-gray-900">
//             ₹ {portfolio?.total_invested ?? "—"}
//           </p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//           <p className="text-sm text-gray-600">Balance</p>
//           <p className="text-2xl font-bold text-gray-900">
//             ₹ {me?.balance ?? "—"}
//           </p>
//         </div>
//         <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
//           <p className="text-sm text-gray-600">Risk distribution</p>
//           <div className="mt-1 text-xs text-gray-800">
//             {(portfolio?.risk_distribution || []).map((r) => (
//               <div
//                 key={r.risk_level}
//                 className="flex items-center justify-between"
//               >
//                 <span className="capitalize">{r.risk_level}</span>
//                 <span>{r.percentage}%</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       <section>
//         <h2 className="text-lg font-medium text-gray-900 mb-3">Products</h2>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {products.map((p) => (
//             <div
//               key={p.id}
//               className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
//             >
//               <h3 className="text-base font-semibold text-gray-900">
//                 {p.name}
//               </h3>
//               <p className="text-sm text-gray-600 capitalize">
//                 {p.investment_type}
//               </p>
//               <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
//                 <span>Yield: {p.annual_yield}%</span>
//                 <span>Tenure: {p.tenure_months}m</span>
//               </div>
//               <div className="mt-4 flex gap-2">
//                 <button
//                   onClick={() => onProductClick && onProductClick(p.id)}
//                   className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
//                 >
//                   View Details
//                 </button>
//                 <button
//                   onClick={() => handleInvest(p.id)}
//                   className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
//                 >
//                   Invest
//                 </button>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       <section className="mt-10">
//         <h2 className="text-lg font-medium text-gray-900 mb-3">
//           Recommended for you
//         </h2>
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {recs.map((p) => (
//             <div
//               key={p.id}
//               className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm"
//             >
//               <h3 className="text-base font-semibold text-gray-900">
//                 {p.name}
//               </h3>
//               <p className="text-sm text-gray-600 capitalize">
//                 {p.risk_level} risk
//               </p>
//               <div className="mt-2 flex items-center justify-between text-sm text-gray-700">
//                 <span>Yield: {p.annual_yield}%</span>
//                 <span>Tenure: {p.tenure_months}m</span>
//               </div>
//               <div className="mt-4 flex gap-2">
//                 <button
//                   onClick={() => onProductClick && onProductClick(p.id)}
//                   className="flex-1 rounded-md border border-indigo-600 text-indigo-600 py-2 text-sm font-medium hover:bg-indigo-50"
//                 >
//                   View Details
//                 </button>
//                 <button
//                   onClick={() => handleInvest(p.id)}
//                   className="flex-1 rounded-md bg-indigo-600 text-white py-2 text-sm font-medium hover:bg-indigo-700"
//                 >
//                   Invest
//                 </button>
//               </div>
//             </div>
//           ))}
//           {recs.length === 0 ? (
//             <p className="text-sm text-gray-600">No recommendations yet.</p>
//           ) : null}
//         </div>
//       </section>
//     </main>
//   );
// }
