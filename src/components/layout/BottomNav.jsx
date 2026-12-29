import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { FiHome, FiGrid, FiHeart, FiShoppingCart, FiUser } from "react-icons/fi";
import { getLocalCart, getLocalWishlist, STORE_EVENT } from "../../utils/store";

const BottomNav = () => {
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  const syncBadges = useCallback(() => {
    const cart = getLocalCart();
    const wishlist = getLocalWishlist();
    setCartCount(cart.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0));
    setWishlistCount(wishlist.length);
  }, []);

  useEffect(() => {
    syncBadges();
    window.addEventListener(STORE_EVENT, syncBadges);
    window.addEventListener("storage", syncBadges);
    return () => {
      window.removeEventListener(STORE_EVENT, syncBadges);
      window.removeEventListener("storage", syncBadges);
    };
  }, [location.pathname, syncBadges]);

  const navItems = [
    { name: "Home", path: "/", icon: FiHome },
    { name: "Flavors", path: "/flavors", icon: FiGrid },
    { name: "Wishlist", path: "/wishlist", icon: FiHeart, badge: wishlistCount, badgeColor: "bg-pink-500 text-white" },
    { name: "Cart", path: "/cart", icon: FiShoppingCart, badge: cartCount, badgeColor: "bg-cyan-400 text-black" },
    { name: "Profile", path: "/profile", icon: FiUser },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-[110] px-3 pt-1 pb-safe pointer-events-none"
    >
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="pointer-events-auto mx-auto max-w-md flex items-center justify-around bg-[#070d16]/92 backdrop-blur-2xl border border-cyan-500/20 rounded-3xl px-2 py-2 shadow-[0_-10px_40px_rgba(0,0,0,0.65)]"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path) ||
                (item.path === "/profile" && location.pathname.startsWith("/orders"));

          return (
            <Link
              key={item.name}
              to={item.path}
              className="relative flex flex-col items-center justify-center flex-1 py-1.5 rounded-2xl transition-colors active:scale-95"
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavActivePill"
                  transition={{ type: "spring", stiffness: 380, damping: 28 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan-400/20 to-emerald-400/10 border border-cyan-400/25"
                />
              )}

              <span className="relative z-10">
                <Icon
                  className={`text-[21px] transition-colors ${isActive ? "text-cyan-300" : "text-white/55"}`}
                />
                {item.badge > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center shadow ${item.badgeColor}`}
                  >
                    {item.badge > 9 ? "9+" : item.badge}
                  </span>
                )}
              </span>

              <span
                className={`relative z-10 mt-1 text-[10px] font-bold tracking-wide transition-colors ${
                  isActive ? "text-cyan-300" : "text-white/45"
                }`}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </motion.div>
    </nav>
  );
};

export default BottomNav;
