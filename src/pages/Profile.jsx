import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiUser,
  FiPackage,
  FiHeart,
  FiShoppingCart,
  FiLogOut,
  FiShield,
  FiHelpCircle,
  FiChevronRight,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { getLocalCart, getLocalOrders, getLocalWishlist } from "../utils/store";
import { useToast } from "../context/ToastContext";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const cartCount = getLocalCart().reduce((s, i) => s + (Number(i.quantity) || 1), 0);
  const wishlistCount = getLocalWishlist().length;
  const orderCount = getLocalOrders().length;

  const handleLogout = async () => {
    await logout();
    showToast("Logged out successfully", "info");
    navigate("/login");
  };

  const quickLinks = [
    { label: "My Orders", sub: orderCount ? `${orderCount} placed` : "Track deliveries", to: "/orders", icon: FiPackage, color: "text-cyan-400" },
    { label: "Wishlist", sub: `${wishlistCount} saved drinks`, to: "/wishlist", icon: FiHeart, color: "text-pink-400" },
    { label: "Shopping Cart", sub: `${cartCount} items ready`, to: "/cart", icon: FiShoppingCart, color: "text-emerald-400" },
    { label: "Help & Support", sub: "FAQs & contact form", to: "/contact", icon: FiHelpCircle, color: "text-amber-400" },
  ];

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-3xl mx-auto min-h-screen text-white space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#091c28] via-[#0b111b] to-[#081d18] border border-cyan-500/20 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left"
      >
        <div className="w-20 h-20 rounded-full border-2 border-cyan-400 bg-black/50 flex items-center justify-center overflow-hidden shrink-0">
          {user?.image || user?.avatar || user?.photoURL ? (
            <img
              src={user.image || user.avatar || user.photoURL}
              alt={user.username || "User"}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <FiUser className="text-3xl text-cyan-400" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <span className="inline-block px-3 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-widest mb-2">
            {user ? (user.role?.toLowerCase() === "admin" ? "Arctic Sip Admin" : "Arctic Sip Member") : "Guest Explorer"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black italic uppercase truncate">
            {user ? user.username || user.name || "Member" : "Welcome to Arctic Sip"}
          </h1>
          <p className="text-sm text-gray-400 truncate mt-0.5">
            {user ? user.email : "Sign in to sync your cart, wishlist, and orders across devices."}
          </p>
        </div>

        {!user && (
          <div className="flex gap-2.5 shrink-0">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black text-xs uppercase tracking-wider"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-full bg-white/10 border border-white/15 text-white font-bold text-xs uppercase tracking-wider"
            >
              Join
            </Link>
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        {quickLinks.map(({ label, sub, to, icon: Icon, color }) => (
          <Link
            key={label}
            to={to}
            className="flex items-center justify-between gap-4 p-5 rounded-3xl bg-[#0b111b] border border-white/10 hover:border-cyan-400/40 transition-all group"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className={`w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl ${color}`}>
                <Icon />
              </div>
              <div className="min-w-0">
                <p className="font-black text-sm uppercase italic truncate">{label}</p>
                <p className="text-xs text-gray-400 truncate">{sub}</p>
              </div>
            </div>
            <FiChevronRight className="text-gray-500 group-hover:text-cyan-400 transition-colors" />
          </Link>
        ))}
      </div>

      {user?.role?.toLowerCase() === "admin" && (
        <Link
          to="/admin"
          className="flex items-center justify-between p-5 rounded-3xl bg-amber-400/10 border border-amber-400/30 hover:bg-amber-400/15 transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 flex items-center justify-center text-amber-300 text-xl">
              <FiShield />
            </div>
            <div>
              <p className="font-black text-sm uppercase italic text-amber-300">Open Admin Panel</p>
              <p className="text-xs text-gray-300">Manage products, slides, orders & analytics</p>
            </div>
          </div>
          <FiChevronRight className="text-amber-300" />
        </Link>
      )}

      {user && (
        <button
          onClick={handleLogout}
          className="w-full py-4 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-400 hover:bg-red-500 hover:text-white font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all"
        >
          <FiLogOut /> Sign Out
        </button>
      )}
    </div>
  );
};

export default Profile;
