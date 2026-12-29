import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiShoppingCart, FiHeart, FiSearch, FiStar, FiX, FiArrowRight } from "react-icons/fi";
import axios from "axios";
import { flavorsData, categoriesData } from "../data/flavors";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import { addToLocalCart, getLocalWishlist, toggleLocalWishlist, STORE_EVENT } from "../utils/store";
import { useToast } from "../context/ToastContext";

const Flavors = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const [products, setProducts] = useState(flavorsData);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);

  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [activeCategory, setActiveCategory] = useState(searchParams.get("category") || "All");
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    const q = searchParams.get("search");
    const c = searchParams.get("category");
    if (q !== null) setSearchQuery(q);
    if (c) setActiveCategory(c);
  }, [searchParams]);

  useEffect(() => {
    const syncWish = () => {
      setWishlistIds(getLocalWishlist().map((i) => String(i.productId || i.id || i._id)));
    };
    syncWish();
    window.addEventListener(STORE_EVENT, syncWish);
    window.addEventListener("storage", syncWish);
    return () => {
      window.removeEventListener(STORE_EVENT, syncWish);
      window.removeEventListener("storage", syncWish);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products`, { timeout: 5000 });
        if (!active) return;
        const remote = Array.isArray(res.data) ? res.data : res.data?.products || [];
        if (remote.length > 0) {
          const seen = new Set(remote.map((item) => (item.title || "").toLowerCase()));
          const merged = [
            ...remote.map((item) => ({
              ...item,
              id: item._id || item.id,
              price: Number(item.price) || 49,
              bgColor: item.bgColor || "#06b6d4",
            })),
            ...flavorsData.filter((l) => !seen.has((l.title || "").toLowerCase())),
          ];
          setProducts(merged);
        }
      } catch {
        // Use rich local flavorsData seamlessly
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProducts();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((item) => {
      const catMatch =
        activeCategory === "All" ||
        (item.category || "").toLowerCase() === activeCategory.toLowerCase() ||
        (activeCategory === "Zero Sugar" && item.isZeroSugar);
      const queryMatch =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.subtitle || "").toLowerCase().includes(q) ||
        (item.category || "").toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q);
      return catMatch && queryMatch;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === "price-desc") list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === "rating") list = [...list].sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));

    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === "All") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next, { replace: true });
  };

  const handleAddToCart = async (e, item) => {
    e.stopPropagation();
    addToLocalCart(item, 1);
    showToast(`${item.title} added to cart`, "success");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.post(
          `${API_BASE_URL}/api/cart`,
          {
            productId: item._id || item.id,
            title: item.title,
            price: item.price,
            quantity: 1,
            img: getImageUrl(item.img || item.bottleImage),
            bgColor: item.bgColor || "#06b6d4",
          },
          { headers: getAuthHeaders(), withCredentials: true }
        );
      } catch {
        // Local cart persisted
      }
    }
  };

  const handleOrderNow = (e, item) => {
    e.stopPropagation();
    navigate("/checkout", { state: { product: item } });
  };

  const handleToggleWishlist = async (e, item) => {
    e.stopPropagation();
    const { added } = toggleLocalWishlist(item);
    showToast(added ? `${item.title} saved to wishlist` : `Removed from wishlist`, added ? "success" : "info");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      const id = String(item._id || item.id);
      try {
        if (added) {
          await axios.post(
            `${API_BASE_URL}/api/wishlist/add`,
            {
              item: {
                productId: id,
                title: item.title,
                price: item.price,
                img: getImageUrl(item.img || item.bottleImage),
              },
            },
            { headers: getAuthHeaders(), withCredentials: true }
          );
        } else {
          await axios.delete(`${API_BASE_URL}/api/wishlist/${id}`, {
            headers: getAuthHeaders(),
            withCredentials: true,
          });
        }
      } catch {
        // Local wishlist persisted
      }
    }
  };

  return (
    <div className="relative pt-28 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen text-white">
      {/* Background Ambient Blobs */}
      <div className="fixed top-20 left-1/4 w-72 sm:w-[500px] h-72 sm:h-[500px] bg-cyan-500/10 blur-[120px] -z-10 rounded-full pointer-events-none" />
      <div className="fixed bottom-10 right-1/4 w-72 sm:w-[450px] h-72 sm:h-[450px] bg-emerald-500/10 blur-[120px] -z-10 rounded-full pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-10 sm:mb-12">
        <span className="inline-block text-cyan-300 font-black tracking-[0.3em] uppercase text-[10px] border border-cyan-500/30 py-1.5 px-5 rounded-full bg-cyan-500/10 mb-4">
          Arctic Sip Collection
        </span>
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase italic tracking-tighter">
          All <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Flavors</span>
        </h1>
        <p className="text-sm text-gray-400 mt-3 max-w-lg mx-auto">
          Browse {products.length}+ ice-cold sodas, energy boosts, fruit fizz blends, and zero-sugar classics.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="bg-[#0b111b]/90 border border-white/10 rounded-3xl p-4 sm:p-5 backdrop-blur-xl mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flavors, brands, or categories..."
              className="w-full pl-11 pr-10 py-3 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm text-white placeholder:text-gray-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <FiX />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-3 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm text-white font-semibold sm:w-52"
          >
            <option value="featured" className="bg-[#0b111b]">Sort: Featured</option>
            <option value="price-asc" className="bg-[#0b111b]">Price: Low to High</option>
            <option value="price-desc" className="bg-[#0b111b]">Price: High to Low</option>
            <option value="rating" className="bg-[#0b111b]">Top Rated</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 max-w-full">
            {categoriesData.map((cat) => {
              const active = activeCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  onClick={() => handleCategoryChange(cat.name)}
                  className={`px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap border transition-all ${
                    active
                      ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-black border-transparent"
                      : "bg-white/[0.04] text-gray-300 border-white/10 hover:border-cyan-400/40"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-gray-400 font-semibold">
            Showing <span className="text-white">{filtered.length}</span> drinks
          </span>
        </div>
      </div>

      {/* Product Grid */}
      {loading && products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
          <span className="text-gray-400 text-xs uppercase tracking-widest font-bold">Loading Drinks...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-white/[0.03] border border-white/10 rounded-3xl">
          <p className="text-xl font-black uppercase italic text-white mb-2">No matching flavors</p>
          <p className="text-sm text-gray-400 mb-6">Try clearing your search or choosing another category.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              handleCategoryChange("All");
            }}
            className="px-6 py-3 rounded-full bg-cyan-400 text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6">
          {filtered.map((item, idx) => {
            const id = String(item._id || item.id);
            const itemColor = item.bgColor || "#06b6d4";
            const isWishlisted = wishlistIds.includes(id);
            const discount =
              item.originalPrice && item.originalPrice > item.price
                ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                : 0;

            return (
              <motion.div
                key={id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.2) }}
                onClick={() => navigate(`/product/${id}`, { state: { product: item } })}
                className="group relative bg-[#0b111b]/90 border border-white/10 p-4 sm:p-5 rounded-3xl flex flex-col hover:border-cyan-400/40 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between absolute top-4 left-4 right-4 z-20 pointer-events-none">
                  {discount > 0 ? (
                    <span className="px-2.5 py-1 rounded-full bg-cyan-400 text-black text-[10px] font-black uppercase">
                      -{discount}%
                    </span>
                  ) : item.badge ? (
                    <span className="px-2.5 py-1 rounded-full bg-black/60 border border-white/15 text-cyan-300 text-[9px] font-bold uppercase">
                      {item.badge}
                    </span>
                  ) : (
                    <span />
                  )}

                  <button
                    onClick={(e) => handleToggleWishlist(e, item)}
                    aria-label="Toggle wishlist"
                    className={`pointer-events-auto p-2 rounded-full border backdrop-blur-md transition-all ${
                      isWishlisted
                        ? "bg-pink-500/20 border-pink-400/50 text-pink-400"
                        : "bg-black/50 border-white/15 text-white/60 hover:text-pink-400"
                    }`}
                  >
                    <FiHeart className={isWishlisted ? "fill-current" : ""} />
                  </button>
                </div>

                <div className="h-48 w-full rounded-2xl bg-black/40 overflow-hidden flex items-center justify-center mb-4 relative">
                  <div
                    className="absolute w-28 h-28 blur-[45px] rounded-full opacity-35 pointer-events-none"
                    style={{ backgroundColor: itemColor }}
                  />
                  <img
                    src={getImageUrl(item.img || item.bottleImage)}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/drinks/sprite.jpg";
                    }}
                    className="w-full h-full object-cover z-10 group-hover:scale-105 transition-transform duration-500"
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  <span>{item.category || "Chilled"} • {item.volume || "330 ml"}</span>
                  <span className="inline-flex items-center gap-1 text-amber-400">
                    <FiStar className="fill-current" /> {item.rating || 4.8}
                  </span>
                </div>

                <h3 className="text-lg font-black italic uppercase tracking-tight text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-1 mb-4">{item.subtitle || item.tagline}</p>

                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-2xl font-black text-white">₹{item.price}</span>
                  {item.originalPrice && item.originalPrice > item.price && (
                    <span className="text-xs text-gray-500 line-through">₹{item.originalPrice}</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 mt-auto">
                  <button
                    onClick={(e) => handleAddToCart(e, item)}
                    className="py-2.5 px-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white hover:text-black text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FiShoppingCart /> Add
                  </button>
                  <button
                    onClick={(e) => handleOrderNow(e, item)}
                    className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 transition-all"
                  >
                    Buy <FiArrowRight />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Stats Strip */}
      <div className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-white/10 pt-12 text-center">
        {[
          { label: "Curated Flavors", val: `${products.length}+` },
          { label: "Happy Sippers", val: "50K+" },
          { label: "Avg Delivery", val: "28m" },
          { label: "Customer Rating", val: "4.9★" },
        ].map((stat) => (
          <div key={stat.label} className="p-5 rounded-3xl bg-white/[0.03] border border-white/10">
            <h4 className="text-3xl sm:text-4xl font-black italic text-cyan-400 mb-1">{stat.val}</h4>
            <p className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Flavors;
