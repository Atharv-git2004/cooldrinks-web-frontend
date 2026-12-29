import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiPackage, FiClock, FiTruck, FiCheckCircle, FiRotateCw } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import { addToLocalCart, getLocalOrders, STORE_EVENT } from "../utils/store";
import { sampleOrdersData } from "../data/flavors";
import { useToast } from "../context/ToastContext";

const Orders = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");

  const loadOrders = async () => {
    const local = getLocalOrders();
    let merged = [...local];

    try {
      const endpoint = user && localStorage.getItem("token") ? "/api/orders/my" : "/api/orders";
      const res = await axios.get(`${API_BASE_URL}${endpoint}`, {
        headers: getAuthHeaders(),
        withCredentials: true,
        timeout: 4500,
      });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const seen = new Set(res.data.map((o) => o.orderId || o.id));
        merged = [...res.data, ...local.filter((o) => !seen.has(o.orderId || o.id))];
      }
    } catch {
      // Offline / fallback
    }

    if (merged.length === 0) {
      merged = sampleOrdersData;
    }

    const filteredByUser =
      user?.email && local.some((o) => o.email === user.email)
        ? merged.filter((o) => o.email === user.email)
        : merged;

    setOrders([...filteredByUser].sort((a, b) => (b.orderId || b.id || "").localeCompare(a.orderId || a.id || "")));
  };

  useEffect(() => {
    loadOrders();
    window.addEventListener(STORE_EVENT, loadOrders);
    window.addEventListener("storage", loadOrders);
    return () => {
      window.removeEventListener(STORE_EVENT, loadOrders);
      window.removeEventListener("storage", loadOrders);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleReorder = (order) => {
    (order.items || []).forEach((item) => addToLocalCart(item, item.quantity || 1));
    showToast("Items added to cart!", "success");
    navigate("/cart");
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Pending":
        return "text-amber-300 bg-amber-400/10 border-amber-400/30";
      case "Shipped":
        return "text-sky-300 bg-sky-400/10 border-sky-400/30";
      case "Delivered":
        return "text-emerald-300 bg-emerald-400/10 border-emerald-400/30";
      default:
        return "text-gray-300 bg-white/10 border-white/15";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
        return <FiClock />;
      case "Shipped":
        return <FiTruck />;
      case "Delivered":
        return <FiCheckCircle />;
      default:
        return <FiPackage />;
    }
  };

  const visibleOrders = orders.filter((o) => filter === "All" || o.status === filter);

  return (
    <div className="min-h-screen bg-[#05080d] pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-5xl mx-auto text-white">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-cyan-500/15 rounded-2xl flex items-center justify-center border border-cyan-400/30 text-cyan-300 text-2xl">
            <FiPackage />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase italic tracking-tight">
              My <span className="text-cyan-400">Orders</span>
            </h1>
            <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mt-0.5">
              Track your chilled deliveries
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", "Pending", "Shipped", "Delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                filter === status
                  ? "bg-cyan-400 text-black border-transparent"
                  : "bg-white/5 text-gray-300 border-white/10 hover:border-cyan-400/30"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {visibleOrders.length === 0 ? (
        <div className="bg-[#0b111b] border border-white/10 rounded-3xl p-12 text-center">
          <FiPackage className="text-5xl text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-black italic uppercase mb-2">No Orders Found</h2>
          <p className="text-gray-400 text-sm mb-6">Start exploring Arctic Sip flavors to place your first order.</p>
          <Link
            to="/flavors"
            className="inline-block px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrders.map((order, idx) => {
            const oid = order.orderId || order.id;
            const steps = ["Pending", "Shipped", "Delivered"];
            const activeStep = steps.indexOf(order.status);

            return (
              <motion.div
                key={oid}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#0b111b] border border-white/10 rounded-3xl p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-xs text-cyan-400 font-bold">{oid}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{order.date} • {order.paymentMethod}</p>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border inline-flex items-center gap-1.5 ${getStatusStyle(order.status)}`}
                  >
                    {getStatusIcon(order.status)} {order.status}
                  </span>
                </div>

                {/* Progress Timeline */}
                <div className="grid grid-cols-3 gap-2">
                  {steps.map((step, sIdx) => (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all ${
                          sIdx <= activeStep ? "bg-gradient-to-r from-cyan-400 to-emerald-400" : "bg-white/10"
                        }`}
                      />
                      <p className={`text-[10px] uppercase font-bold tracking-wider ${sIdx <= activeStep ? "text-cyan-300" : "text-gray-500"}`}>
                        {step}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Items */}
                <div className="space-y-2.5">
                  {(order.items || []).map((item, iIdx) => (
                    <div
                      key={iIdx}
                      className="flex items-center justify-between gap-3 bg-black/40 p-3 rounded-2xl border border-white/5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={getImageUrl(item.img || item.image || item.bottleImage)}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/drinks/sprite.jpg";
                          }}
                          className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-black truncate">{item.title}</h3>
                          <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-sm shrink-0">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 pt-4">
                  <p className="text-xs text-gray-400 max-w-md">{order.address}</p>
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <button
                      onClick={() => handleReorder(order)}
                      className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-cyan-400 hover:text-black border border-white/10 text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 transition-all"
                    >
                      <FiRotateCw /> Reorder
                    </button>
                    <div className="text-right">
                      <p className="text-[10px] uppercase text-gray-500 font-bold">Total</p>
                      <p className="text-2xl font-black italic text-white">₹{order.total}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Orders;
