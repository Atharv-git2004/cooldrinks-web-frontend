import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiClock, FiTruck, FiCheckCircle, FiUser, FiMapPin, FiPhone, FiMail } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { sampleOrdersData } from "../data/flavors";
import { getLocalOrders, saveLocalOrders } from "../utils/store";
import { useToast } from "../context/ToastContext";

const ManageOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("All");

  const loadOrders = async () => {
    const local = getLocalOrders();
    try {
      const res = await axios.get(`${API_BASE_URL}/api/orders`, { timeout: 4500 });
      if (Array.isArray(res.data) && res.data.length > 0) {
        const seen = new Set(res.data.map((o) => o.orderId || o.id));
        setOrders([...res.data, ...local.filter((o) => !seen.has(o.orderId || o.id))]);
        return;
      }
    } catch {
      // Fallback
    }
    setOrders(local.length > 0 ? [...local].reverse() : sampleOrdersData);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setOrders((prev) => prev.map((o) => ((o.orderId || o.id) === orderId ? { ...o, status: newStatus } : o)));
    const local = getLocalOrders();
    if (local.some((o) => (o.orderId || o.id) === orderId)) {
      saveLocalOrders(local.map((o) => ((o.orderId || o.id) === orderId ? { ...o, status: newStatus } : o)));
    }
    try {
      await axios.put(`${API_BASE_URL}/api/orders/${orderId}/status`, { status: newStatus });
    } catch {
      // Updated locally
    }
    showToast(`Order ${orderId} marked ${newStatus}`, "success");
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

  const filteredOrders = orders.filter((order) => filter === "All" || order.status === filter);

  return (
    <div className="text-white space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase italic tracking-tight">
            Manage <span className="text-cyan-400">Orders</span>
          </h1>
          <p className="text-gray-400 text-xs uppercase tracking-widest font-bold mt-1">
            {orders.length} total customer orders
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", "Pending", "Shipped", "Delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                filter === status ? "bg-cyan-400 text-black border-transparent" : "bg-white/5 text-gray-300 border-white/10"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-[#0b111b] border border-white/10 rounded-3xl text-gray-400 text-sm">
          No {filter !== "All" ? filter : ""} orders found.
        </div>
      ) : (
        <div className="grid gap-5">
          {filteredOrders.map((order) => {
            const oid = order.orderId || order.id;
            return (
              <motion.div
                layout
                key={oid}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#0b111b] border border-white/10 rounded-3xl p-5 sm:p-7 grid lg:grid-cols-3 gap-6"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-cyan-400 font-bold">{oid}</span>
                    <span className="text-xs text-gray-400">{order.date}</span>
                  </div>
                  <h3 className="text-lg font-black flex items-center gap-2">
                    <FiUser className="text-cyan-400" /> {order.customerName}
                  </h3>
                  <p className="text-xs text-gray-400 flex items-center gap-2"><FiMail /> {order.email}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-2"><FiPhone /> {order.phone}</p>
                  <p className="text-xs text-gray-400 flex items-start gap-2 pt-2 border-t border-white/10">
                    <FiMapPin className="mt-0.5 text-pink-400 shrink-0" /> {order.address}
                  </p>
                </div>

                <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-2.5 h-fit">
                  <p className="text-[10px] uppercase font-black tracking-wider text-gray-400">Items</p>
                  {(order.items || []).map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-200 truncate pr-2">
                        {item.title} <span className="text-cyan-400 font-bold">x{item.quantity}</span>
                      </span>
                      <span className="font-mono text-gray-300 shrink-0">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-white/10 font-black italic text-lg">
                    <span className="text-cyan-400 text-xs uppercase not-italic">Total</span>
                    <span>₹{order.total}</span>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase font-black tracking-wider text-gray-400 mb-2">Status</p>
                    <span className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-black uppercase border ${getStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { name: "Pending", icon: FiClock, cls: "hover:bg-amber-400 hover:text-black" },
                      { name: "Shipped", icon: FiTruck, cls: "hover:bg-sky-400 hover:text-black" },
                      { name: "Delivered", icon: FiCheckCircle, cls: "hover:bg-emerald-400 hover:text-black" },
                    ].map(({ name, icon: Icon, cls }) => (
                      <button
                        key={name}
                        disabled={order.status === name}
                        onClick={() => handleStatusChange(oid, name)}
                        className={`p-2.5 rounded-xl border border-white/10 text-[10px] font-bold uppercase flex items-center justify-center gap-1 transition-all disabled:opacity-30 ${cls}`}
                      >
                        <Icon /> <span className="hidden sm:inline">{name}</span>
                      </button>
                    ))}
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

export default ManageOrders;
