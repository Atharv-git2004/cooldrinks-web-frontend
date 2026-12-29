import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiShoppingCart,
  FiHeart,
  FiStar,
  FiArrowRight,
  FiTruck,
  FiShield,
  FiZap,
  FiTag,
  FiCheck,
} from "react-icons/fi";
import HeroCarousel from "../components/carousel/HeroCarousel";
import {
  flavorsData,
  categoriesData,
  testimonialsData,
  heroSlidesData,
} from "../data/flavors";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import {
  addToLocalCart,
  getLocalWishlist,
  toggleLocalWishlist,
  STORE_EVENT,
} from "../utils/store";
import { useToast } from "../context/ToastContext";

const Home = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [activeThemeColor, setActiveThemeColor] = useState("#06b6d4");
  const [products, setProducts] = useState(flavorsData);
  const [heroData, setHeroData] = useState(heroSlidesData);
  const [loading, setLoading] = useState(false);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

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
    const fetchData = async () => {
      setLoading(true);
      const [heroRes, prodRes] = await Promise.allSettled([
        axios.get(`${API_BASE_URL}/api/home/get`, { timeout: 4500 }),
        axios.get(`${API_BASE_URL}/api/products`, { timeout: 4500 }),
      ]);

      if (!active) return;

      if (heroRes.status === "fulfilled" && Array.isArray(heroRes.value.data) && heroRes.value.data.length > 0) {
        setHeroData(heroRes.value.data);
      }

      if (prodRes.status === "fulfilled") {
        const remote = Array.isArray(prodRes.value.data) ? prodRes.value.data : prodRes.value.data?.products || [];
        if (remote.length > 0) {
          const seen = new Set(remote.map((p) => (p.title || "").toLowerCase()));
          const merged = [
            ...remote,
            ...flavorsData.filter((l) => !seen.has((l.title || "").toLowerCase())),
          ];
          setProducts(merged);
        }
      }
      setLoading(false);
    };

    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts =
    selectedCategory === "All"
      ? products.slice(0, 8)
      : products.filter((p) => (p.category || "").toLowerCase() === selectedCategory.toLowerCase()).slice(0, 8);

  const handleProductClick = (product) => {
    const id = product._id || product.id;
    navigate(`/product/${id}`, { state: { product } });
  };

  const handleAddToCart = async (e, product) => {
    e.stopPropagation();
    addToLocalCart(product, 1);
    showToast(`${product.title} added to cart`, "success");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.post(
          `${API_BASE_URL}/api/cart`,
          {
            productId: product._id || product.id,
            title: product.title,
            price: product.price,
            quantity: 1,
            img: getImageUrl(product.img || product.bottleImage),
            bgColor: product.bgColor || "#06b6d4",
          },
          { headers: getAuthHeaders(), withCredentials: true }
        );
      } catch {
        // Local cart already saved
      }
    }
  };

  const handleWishlist = async (e, product) => {
    e.stopPropagation();
    const { added } = toggleLocalWishlist(product);
    showToast(added ? `${product.title} saved to wishlist` : `Removed from wishlist`, added ? "success" : "info");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      const id = product._id || product.id;
      try {
        if (added) {
          await axios.post(
            `${API_BASE_URL}/api/wishlist/add`,
            {
              item: {
                productId: String(id),
                title: product.title,
                price: product.price,
                img: getImageUrl(product.img || product.bottleImage),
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
        // Local wishlist already saved
      }
    }
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
    showToast("Subscribed to Arctic Sip drops!", "success");
  };

  return (
    <div className="relative min-h-[100dvh] w-full bg-[#05080d] text-white overflow-x-hidden">
      {/* Ambient Dynamic Glow */}
      <div
        className="fixed inset-0 pointer-events-none transition-colors duration-1000 z-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${activeThemeColor} 0%, transparent 62%)`,
        }}
      />
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] pointer-events-none z-0 opacity-40" />

      {/* HERO SECTION */}
      <div className="w-full pt-[72px] sm:pt-[84px] relative z-10">
        <HeroCarousel onColorChange={setActiveThemeColor} heroData={heroData} />
      </div>

      {/* TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[
            { icon: FiTruck, title: "30-Min Cold Delivery", sub: "Insulated ice-pack transit" },
            { icon: FiShield, title: "100% Authentic", sub: "Factory-sealed chilled cans" },
            { icon: FiZap, title: "16+ Iconic Flavors", sub: "Cola, Energy & Zero Sugar" },
            { icon: FiTag, title: "Save With ARCTIC10", sub: "10% off every chilled order" },
          ].map(({ icon: Icon, title, sub }) => (
            <div
              key={title}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-xl"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-400/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300 shrink-0">
                <Icon className="text-lg" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-white truncate">{title}</p>
                <p className="text-[10px] sm:text-xs text-gray-400 truncate">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CORE LINEUP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">
              Frosty Curated Picks
            </span>
            <h2 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tighter mt-1">
              Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Signature</span> Lineup
            </h2>
          </div>

          <Link
            to="/flavors"
            className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-cyan-400 hover:text-cyan-300 transition-colors w-fit"
          >
            View All {products.length} Drinks <FiArrowRight />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 mb-8">
          {categoriesData.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all ${
                  active
                    ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-black border-transparent shadow-lg shadow-cyan-500/20"
                    : "bg-white/[0.04] text-gray-300 border-white/10 hover:border-cyan-400/40"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {loading && products.length === 0 ? (
          <div className="py-20 text-center text-gray-400 text-sm">Loading Arctic Sip drinks...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filteredProducts.map((product, index) => {
              const id = String(product._id || product.id);
              const isWishlisted = wishlistIds.includes(id);
              const discount =
                product.originalPrice && product.originalPrice > product.price
                  ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                  : 0;

              return (
                <motion.div
                  key={id}
                  onClick={() => handleProductClick(product)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                  className="group relative bg-[#0b111b]/85 border border-white/10 rounded-3xl p-4 sm:p-5 hover:border-cyan-400/40 transition-all cursor-pointer flex flex-col backdrop-blur-xl"
                >
                  {/* Badges & Wishlist */}
                  <div className="flex items-center justify-between absolute top-4 left-4 right-4 z-20 pointer-events-none">
                    {discount > 0 ? (
                      <span className="px-2.5 py-1 rounded-full bg-cyan-400 text-black text-[10px] font-black uppercase tracking-wider shadow">
                        -{discount}%
                      </span>
                    ) : product.badge ? (
                      <span className="px-2.5 py-1 rounded-full bg-black/60 border border-white/15 text-cyan-300 text-[9px] font-bold uppercase tracking-wider">
                        {product.badge}
                      </span>
                    ) : (
                      <span />
                    )}

                    <button
                      onClick={(e) => handleWishlist(e, product)}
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

                  {/* Image */}
                  <div className="h-44 sm:h-48 w-full rounded-2xl bg-black/40 overflow-hidden mb-4 relative flex items-center justify-center">
                    <div
                      className="w-28 h-28 rounded-full blur-[45px] opacity-35 absolute pointer-events-none"
                      style={{ backgroundColor: product.bgColor || "#06b6d4" }}
                    />
                    <img
                      src={getImageUrl(product.img || product.bottleImage)}
                      alt={product.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/drinks/sprite.jpg";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 relative z-10"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-1.5">
                    <span>{product.category || "Chilled"} • {product.volume || "330 ml"}</span>
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <FiStar className="fill-current" /> {product.rating || 4.8}
                    </span>
                  </div>

                  <h3 className="text-lg font-black uppercase italic tracking-tight text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                    {product.title}
                  </h3>
                  <p className="text-xs text-gray-400 line-clamp-1 mt-0.5 mb-4">
                    {product.subtitle || product.tagline || "Ice-cold refreshment"}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xl font-black text-white">₹{product.price}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-xs text-gray-500 line-through ml-2">₹{product.originalPrice}</span>
                      )}
                    </div>
                    <button
                      onClick={(e) => handleAddToCart(e, product)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-gradient-to-r hover:from-cyan-400 hover:to-emerald-400 hover:text-black border border-white/10 hover:border-transparent text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <FiShoppingCart /> Add
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 relative z-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#07212e] via-[#071a24] to-[#08241d] border border-cyan-500/25 p-7 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <span className="inline-block px-3 py-1 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-[0.2em]">
              Limited Weekend Deal
            </span>
            <h3 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tighter">
              Chill More, <span className="text-cyan-400">Pay Less</span>
            </h3>
            <p className="text-sm sm:text-base text-gray-300">
              Apply code <span className="font-mono font-black text-white bg-white/10 px-2 py-0.5 rounded">ARCTIC10</span> for
              10% off or <span className="font-mono font-black text-white bg-white/10 px-2 py-0.5 rounded">FIRST50</span> on orders above ₹250.
            </p>
          </div>
          <Link
            to="/flavors"
            className="px-8 py-4 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest hover:brightness-110 transition-all inline-flex items-center gap-2 shrink-0 shadow-xl shadow-cyan-500/20"
          >
            Build Your Pack <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-14 relative z-10">
        <div className="text-center mb-10">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-400">Community Love</span>
          <h2 className="text-3xl sm:text-5xl font-black italic uppercase tracking-tighter mt-1">
            Chilled & <span className="text-cyan-400">Approved</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonialsData.map((t) => (
            <div
              key={t.id}
              className="p-6 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-xl flex flex-col justify-between gap-4"
            >
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <FiStar key={idx} className="fill-current text-sm" />
                ))}
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">“{t.quote}”</p>
              <div>
                <p className="text-sm font-black text-white">{t.name}</p>
                <p className="text-[11px] text-cyan-400 font-semibold">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8 pb-20 pt-4 relative z-10">
        <div className="rounded-3xl bg-[#0a121d] border border-white/10 p-7 sm:p-10 text-center">
          <h3 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight">
            Get Fresh <span className="text-cyan-400">Arctic Drops</span>
          </h3>
          <p className="text-sm text-gray-400 mt-2 mb-6 max-w-md mx-auto">
            New limited-edition sodas, combo offers, and flash chill sales sent straight to your inbox.
          </p>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <FiCheck /> You’re on the list! Stay frosty.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} autoComplete="off" className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                autoComplete="off"
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-5 py-3.5 rounded-full bg-black/50 border border-white/15 focus:border-cyan-400 outline-none text-sm text-white placeholder:text-gray-500"
              />
              <button
                type="submit"
                className="px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all"
              >
                Join
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
