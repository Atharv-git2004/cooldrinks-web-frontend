import React, { useState, useEffect } from "react";
import { FiDatabase, FiUsers, FiActivity, FiPackage, FiArrowUpRight, FiRefreshCw } from "react-icons/fi";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { flavorsData, sampleOrdersData } from "../data/flavors";
import { getLocalOrders } from "../utils/store";

const defaultMonthly = [
  { name: "Jul", sales: 12400 },
  { name: "Aug", sales: 15800 },
  { name: "Sep", sales: 14200 },
  { name: "Oct", sales: 19600 },
  { name: "Nov", sales: 24100 },
  { name: "Dec", sales: 29800 },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: flavorsData.length,
    totalUsers: 48,
    totalOrders: sampleOrdersData.length,
    totalSales: 29800,
    monthlySales: defaultMonthly,
    recentLogs: [],
  });
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/stats`, { timeout: 4500 });
      if (response.data) {
        setStats({
          totalProducts: Number(response.data.totalProducts) || flavorsData.length,
          totalUsers: Number(response.data.totalUsers) || 1,
          totalOrders: Number(response.data.totalOrders) || sampleOrdersData.length,
          totalSales: Number(response.data.totalSales) || 29800,
          monthlySales: Array.isArray(response.data.monthlySales) && response.data.monthlySales.length
            ? response.data.monthlySales
            : defaultMonthly,
          recentLogs: Array.isArray(response.data.recentLogs) ? response.data.recentLogs : [],
        });
        setLive(true);
      }
    } catch {
      const orders = getLocalOrders().length ? getLocalOrders() : sampleOrdersData;
      const sales = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
      setStats({
        totalProducts: flavorsData.length,
        totalUsers: 48,
        totalOrders: orders.length,
        totalSales: sales || 29800,
        monthlySales: defaultMonthly,
        recentLogs: orders.slice(0, 4).map((o) => ({
          title: `Order ${o.orderId || o.id}`,
          detail: `${o.customerName} • ₹${o.total} • ${o.status}`,
          type: o.status === "Delivered" ? "green" : o.status === "Shipped" ? "cyan" : "yellow",
          date: o.date,
        })),
      });
      setLive(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const cards = [
    { label: "Active Flavors", value: stats.totalProducts, icon: FiDatabase, accent: "text-cyan-400" },
    { label: "Total Users", value: stats.totalUsers, icon: FiUsers, accent: "text-emerald-400" },
    { label: "Orders", value: stats.totalOrders, icon: FiPackage, accent: "text-sky-400" },
    { label: "Total Revenue", value: `₹${stats.totalSales.toLocaleString("en-IN")}`, icon: FiActivity, accent: "text-amber-300" },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight">
            Arctic Sip <span className="text-cyan-400">Dashboard</span>
          </h1>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
            {live ? "Live Database Connected" : "Preview Analytics (Demo Sync)"}
          </p>
        </div>
        <button
          onClick={fetchDashboardStats}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase hover:bg-white/10 transition-all disabled:opacity-50"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon, accent }) => (
          <div
            key={label}
            className="bg-[#0b111b] border border-white/10 p-5 rounded-3xl flex items-center justify-between gap-3 hover:border-cyan-400/35 transition-all"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 truncate">{label}</p>
              <h3 className={`text-2xl sm:text-3xl font-black italic mt-1 ${accent}`}>
                {loading ? "..." : value}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl text-cyan-300 shrink-0">
              <Icon />
            </div>
          </div>
        ))}
      </div>

      {/* Chart & Logs */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0b111b] border border-white/10 p-5 sm:p-6 rounded-3xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-white">Revenue Trend</h4>
              <p className="text-[11px] text-gray-400">Monthly Arctic Sip performance</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full">
              +18.4% <FiArrowUpRight />
            </span>
          </div>

          <div className="w-full h-64 text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlySales} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <defs>
                  <linearGradient id="arcticSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} />
                <YAxis stroke="#64748b" tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0b111b",
                    borderColor: "rgba(34,211,238,0.25)",
                    borderRadius: "16px",
                    color: "#fff",
                  }}
                />
                <Area type="monotone" dataKey="sales" stroke="#22d3ee" strokeWidth={3} fill="url(#arcticSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#0b111b] border border-white/10 p-5 sm:p-6 rounded-3xl flex flex-col">
          <h4 className="text-sm font-black uppercase tracking-wider text-white mb-5">Recent Activity</h4>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-64 pr-1">
            {(stats.recentLogs.length > 0
              ? stats.recentLogs
              : [
                  { title: "Catalog Ready", detail: "16 Arctic Sip drinks loaded", type: "green", date: "Today" },
                  { title: "Promo Active", detail: "ARCTIC10 • 10% discount enabled", type: "cyan", date: "Today" },
                  { title: "Cold Chain Sync", detail: "All delivery hubs operational", type: "yellow", date: "Today" },
                ]
            ).map((log, i) => (
              <div key={i} className="flex gap-3 p-3.5 bg-black/40 rounded-2xl border border-white/5">
                <div
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    log.type === "green" ? "bg-emerald-400" : log.type === "cyan" ? "bg-cyan-400" : "bg-amber-400"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{log.title}</p>
                  <p className="text-[11px] text-gray-400 truncate">{log.detail}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">{log.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
