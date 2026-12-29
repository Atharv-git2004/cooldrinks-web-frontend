import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiSearch, FiShoppingCart, FiHeart, FiLogOut, FiUser, FiPackage, FiX } from "react-icons/fi";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL, getAuthHeaders } from "../../config/api";
import { getLocalCart, getLocalWishlist, STORE_EVENT } from "../../utils/store";

export const ArcticLogo = ({ compact = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 p-[1.5px] shadow-[0_0_20px_rgba(6,182,212,0.35)] shrink-0">
      <div className="w-full h-full rounded-[10px] bg-[#05080d] flex items-center justify-center">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2.5C12 2.5 5.5 10.2 5.5 15.2C5.5 18.95 8.41 22 12 22C15.59 22 18.5 18.95 18.5 15.2C18.5 10.2 12 2.5 12 2.5Z"
            fill="url(#navIceGrad)"
          />
          <path
            d="M9 15.2C9 17 10.3 18.5 12 18.8"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
          <defs>
            <linearGradient id="navIceGrad" x1="5.5" y1="2.5" x2="18.5" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#10B981" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
    {!compact && (
      <span className="text-white font-black text-lg sm:text-xl tracking-tight italic uppercase leading-none">
        Arctic <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Sip</span>
      </span>
    )}
  </div>
);

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);

  const syncCounts = useCallback(async () => {
    const localCart = getLocalCart();
    const localWishlist = getLocalWishlist();
    const localCartTotal = localCart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

    setCartCount(localCartTotal);
    setWishlistCount(localWishlist.length);

    const token = localStorage.getItem("token");
    if (!user || !token || token === "undefined" || token === "null") return;

    try {
      const config = { headers: getAuthHeaders(), withCredentials: true, timeout: 4000 };
      const [cartRes, wishlistRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/cart`, config),
        axios.get(`${API_BASE_URL}/api/wishlist`, config),
      ]);

      if (cartRes.status === "fulfilled") {
        const items = cartRes.value.data?.items || cartRes.value.data || [];
        if (Array.isArray(items) && items.length > 0) {
          setCartCount(items.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0));
        }
      }
      if (wishlistRes.status === "fulfilled") {
        const items = wishlistRes.value.data?.items || wishlistRes.value.data || [];
        if (Array.isArray(items) && items.length > 0) {
          setWishlistCount(items.length);
        }
      }
    } catch {
      // Keep local counts silently
    }
  }, [user]);

  useEffect(() => {
    syncCounts();
    window.addEventListener(STORE_EVENT, syncCounts);
    window.addEventListener("storage", syncCounts);
    return () => {
      window.removeEventListener(STORE_EVENT, syncCounts);
      window.removeEventListener("storage", syncCounts);
    };
  }, [location.pathname, syncCounts]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/flavors?search=${encodeURIComponent(q)}` : "/flavors");
  };

  const handleLogout = async () => {
    await logout();
    setCartCount(getLocalCart().reduce((s, i) => s + (Number(i.quantity) || 1), 0));
    setWishlistCount(getLocalWishlist().length);
    navigate("/login");
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Flavors", path: "/flavors" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-[100] px-3 sm:px-6 lg:px-10 pt-3 sm:pt-4 pointer-events-none">
      <div
        className={`max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl sm:rounded-full border transition-all duration-300 pointer-events-auto ${
          scrolled
            ? "bg-[#060b12]/90 backdrop-blur-2xl border-cyan-500/20 shadow-[0_12px_40px_rgba(0,0,0,0.65)]"
            : "bg-[#060b12]/55 backdrop-blur-xl border-white/10 shadow-2xl"
        }`}
      >
        <Link to="/" className="shrink-0" aria-label="Arctic Sip Home">
          <ArcticLogo />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-8 text-white/75 font-bold text-xs tracking-[0.2em] uppercase">
          {navLinks.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative py-1 transition-colors hover:text-cyan-400 ${active ? "text-cyan-400" : ""}`}
              >
                {item.name}
                {active && (
                  <motion.span
                    layoutId="navUnderline"
                    className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full"
                  />
                )}
              </Link>
            );
          })}
          {user?.role?.toLowerCase() === "admin" && (
            <Link
              to="/admin"
              className="px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 hover:bg-amber-400 hover:text-black transition-all text-[10px] font-black tracking-widest"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => setSearchOpen((prev) => !prev)}
            className="p-2 rounded-full text-white/75 hover:text-cyan-400 hover:bg-white/5 transition-all"
            title="Search drinks"
            aria-label="Search drinks"
          >
            {searchOpen ? <FiX className="text-lg" /> : <FiSearch className="text-lg" />}
          </button>

          <Link
            to="/orders"
            className={`hidden md:flex p-2 rounded-full transition-all hover:bg-white/5 ${
              location.pathname === "/orders" ? "text-cyan-400" : "text-white/75 hover:text-cyan-400"
            }`}
            title="My Orders"
            aria-label="My Orders"
          >
            <FiPackage className="text-lg" />
          </Link>

          <Link
            to="/wishlist"
            className={`hidden md:flex relative p-2 rounded-full transition-all hover:bg-white/5 ${
              location.pathname === "/wishlist" ? "text-pink-400" : "text-white/75 hover:text-pink-400"
            }`}
            title="Wishlist"
            aria-label="Wishlist"
          >
            <FiHeart className="text-lg" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-pink-500 text-[9px] text-white font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className={`relative p-2 rounded-full transition-all hover:bg-white/5 ${
              location.pathname === "/cart" ? "text-cyan-400" : "text-white/75 hover:text-cyan-400"
            }`}
            title="Cart"
            aria-label="Cart"
          >
            <FiShoppingCart className="text-lg" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-cyan-400 text-[9px] text-black font-black min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="hidden sm:flex items-center gap-2 border-l border-white/10 pl-3 ml-1">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="flex items-center gap-2 pr-1 group"
                  title="Profile"
                >
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-cyan-400/60 bg-slate-800 flex items-center justify-center shrink-0">
                    {user.image || user.avatar || user.photoURL ? (
                      <img
                        src={user.image || user.avatar || user.photoURL}
                        alt={user.username || "User"}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-cyan-300 font-black text-xs uppercase">
                        {(user.username || user.name || "U").charAt(0)}
                      </span>
                    )}
                  </div>
                  <span className="hidden xl:block text-xs font-bold text-white/90 group-hover:text-cyan-400 transition-colors max-w-[90px] truncate">
                    {user.username || user.name || "Member"}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 bg-red-500/10 text-red-400 rounded-full hover:bg-red-500 hover:text-white transition-all"
                  title="Logout"
                  aria-label="Logout"
                >
                  <FiLogOut className="text-base" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black text-[10px] uppercase tracking-wider px-4 py-2 rounded-full hover:brightness-110 transition-all shadow-lg shadow-cyan-500/20"
              >
                <FiUser className="text-sm" /> Login
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-xl mx-auto mt-3 pointer-events-auto"
          >
            <div className="flex items-center gap-2 bg-[#060b12]/95 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl px-4 py-2.5 shadow-2xl">
              <FiSearch className="text-cyan-400 shrink-0 text-lg" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Sprite, Monster, Zero Sugar, Cola..."
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-white/35"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-cyan-400 text-black font-black text-[10px] uppercase tracking-wider hover:bg-cyan-300 transition-colors"
              >
                Search
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
