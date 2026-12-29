import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { FiMinus, FiPlus, FiHeart, FiArrowLeft, FiShoppingCart, FiStar, FiCheckCircle, FiTruck } from "react-icons/fi";
import axios from "axios";
import { flavorsData } from "../data/flavors";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import { addToLocalCart, getLocalWishlist, toggleLocalWishlist, STORE_EVENT } from "../utils/store";
import { useToast } from "../context/ToastContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const getInitialProduct = () => {
    const passed = location.state?.product;
    if (passed) return passed;
    return flavorsData.find((f) => String(f.id) === String(id)) || null;
  };

  const [product, setProduct] = useState(getInitialProduct);
  const [loading, setLoading] = useState(!product);

  useEffect(() => {
    setQuantity(1);
    const initial = getInitialProduct();
    if (initial) {
      setProduct(initial);
      setLoading(false);
    }

    const fetchRemote = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products/${id}`, { timeout: 4500 });
        if (res.data) {
          setProduct(res.data);
        }
      } catch {
        // Fallback to local already checked
      } finally {
        setLoading(false);
      }
    };

    if (!initial || String(id).length === 24) {
      fetchRemote();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const syncWish = () => {
      const targetId = String(product?._id || product?.id || id);
      setWishlisted(getLocalWishlist().some((i) => String(i.productId || i.id || i._id) === targetId));
    };
    syncWish();
    window.addEventListener(STORE_EVENT, syncWish);
    window.addEventListener("storage", syncWish);
    return () => {
      window.removeEventListener(STORE_EVENT, syncWish);
      window.removeEventListener("storage", syncWish);
    };
  }, [product, id]);

  const related = useMemo(() => {
    if (!product) return flavorsData.slice(0, 4);
    return flavorsData
      .filter((f) => String(f.id) !== String(product.id) && f.title !== product.title)
      .sort((a, b) => (a.category === product.category ? -1 : b.category === product.category ? 1 : 0))
      .slice(0, 4);
  }, [product]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05080d] text-cyan-400 font-black uppercase italic">
        Loading Drink...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#05080d] text-white px-4 text-center">
        <h1 className="text-3xl font-black uppercase italic mb-3">Drink Not Found</h1>
        <p className="text-gray-400 mb-6">This flavor may have sold out or moved.</p>
        <button
          onClick={() => navigate("/flavors")}
          className="px-6 py-3 rounded-full bg-cyan-400 text-black font-black uppercase text-xs tracking-widest"
        >
          Browse Flavors
        </button>
      </div>
    );
  }

  const productTitle = product.title || "Arctic Sip Drink";
  const productPrice = Number(product.price) || 49;
  const originalPrice = product.originalPrice ? Number(product.originalPrice) : 0;
  const discount = originalPrice > productPrice ? Math.round(((originalPrice - productPrice) / originalPrice) * 100) : 0;
  const productImage = getImageUrl(product.img || product.bottleImage || product.displayImage);
  const bgColor = product.bgColor || "#06b6d4";

  const handleAddToCart = async (goCheckout = false) => {
    addToLocalCart(product, quantity);
    showToast(`${quantity}x ${productTitle} added to cart`, "success");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.post(
          `${API_BASE_URL}/api/cart`,
          {
            productId: product._id || product.id || id,
            title: productTitle,
            price: productPrice,
            quantity,
            img: productImage,
            bgColor,
          },
          { headers: getAuthHeaders(), withCredentials: true }
        );
      } catch {
        // Local cart persisted
      }
    }

    if (goCheckout) {
      navigate("/checkout", { state: { product: { ...product, quantity } } });
    }
  };

  const handleWishlist = async () => {
    const { added } = toggleLocalWishlist(product);
    showToast(added ? `${productTitle} added to wishlist` : `Removed from wishlist`, added ? "success" : "info");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      const pid = String(product._id || product.id || id);
      try {
        if (added) {
          await axios.post(
            `${API_BASE_URL}/api/wishlist/add`,
            { item: { productId: pid, title: productTitle, price: productPrice, img: productImage } },
            { headers: getAuthHeaders(), withCredentials: true }
          );
        } else {
          await axios.delete(`${API_BASE_URL}/api/wishlist/${pid}`, {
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
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-8 max-w-6xl mx-auto min-h-screen text-white">
      <button
        onClick={() => navigate(-1)}
        className="mb-8 inline-flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-colors font-bold uppercase text-xs tracking-widest bg-white/5 border border-white/10 px-4 py-2 rounded-full"
      >
        <FiArrowLeft /> Back
      </button>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
        {/* Image Card */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative flex justify-center items-center bg-[#0b111b] border border-white/10 rounded-[2rem] p-6 sm:p-10 overflow-hidden aspect-square"
        >
          <div
            className="absolute w-56 h-56 blur-[80px] rounded-full opacity-40 pointer-events-none"
            style={{ backgroundColor: bgColor }}
          />
          {discount > 0 && (
            <span className="absolute top-5 left-5 z-20 px-3 py-1 rounded-full bg-cyan-400 text-black text-xs font-black uppercase">
              Save {discount}%
            </span>
          )}
          <img
            src={productImage}
            alt={productTitle}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/drinks/sprite.jpg";
            }}
            className="w-full h-full object-cover rounded-3xl shadow-2xl relative z-10"
          />
        </motion.div>

        {/* Details */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <span
                className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border"
                style={{ color: bgColor, borderColor: `${bgColor}60`, backgroundColor: `${bgColor}18` }}
              >
                {product.category || "Chilled Beverage"}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                <FiStar className="fill-current" /> {product.rating || 4.8} ({product.reviewsCount || 210} reviews)
              </span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black italic uppercase tracking-tighter leading-none">
              {productTitle}
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 font-semibold mt-2">
              {product.subtitle || product.tagline || "Arctic Sip Signature"}
            </p>
          </div>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed">
            {product.description || "Served ice-cold for instant, crisp refreshment."}
          </p>

          {/* Meta Grid */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Volume", value: product.volume || "330 ml" },
              { label: "Energy", value: product.calories || "120 kcal" },
              { label: "Stock", value: `${product.stock || 80}+ Ready` },
            ].map((meta) => (
              <div key={meta.label} className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{meta.label}</p>
                <p className="text-sm font-black text-white mt-0.5">{meta.value}</p>
              </div>
            ))}
          </div>

          {/* Price & Quantity */}
          <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-black tracking-widest block mb-1">
                Subtotal ({quantity}x)
              </span>
              <div className="flex items-baseline gap-2.5">
                <span className="text-4xl font-black text-white">₹{productPrice * quantity}</span>
                {originalPrice > productPrice && (
                  <span className="text-base text-gray-500 line-through">₹{originalPrice * quantity}</span>
                )}
              </div>
            </div>

            <div className="flex items-center border border-white/15 rounded-2xl bg-[#0b111b] overflow-hidden">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3.5 hover:bg-white/10 transition-colors"
                aria-label="Decrease quantity"
              >
                <FiMinus />
              </button>
              <span className="px-5 text-lg font-black">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="px-4 py-3.5 hover:bg-white/10 transition-colors"
                aria-label="Increase quantity"
              >
                <FiPlus />
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => handleAddToCart(false)}
              className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 hover:brightness-110 transition-all active:scale-95 shadow-lg shadow-cyan-500/20"
            >
              <FiShoppingCart className="text-base" /> Add to Cart
            </button>
            <button
              onClick={() => handleAddToCart(true)}
              className="flex-1 py-4 px-6 rounded-2xl border border-white/25 bg-white/5 hover:bg-white hover:text-black font-black uppercase text-xs tracking-widest transition-all"
            >
              Buy Now
            </button>
            <button
              onClick={handleWishlist}
              aria-label="Wishlist"
              className={`py-4 px-5 rounded-2xl border text-xl flex items-center justify-center transition-all ${
                wishlisted
                  ? "bg-pink-500/20 border-pink-400 text-pink-400"
                  : "border-white/15 bg-white/5 text-gray-300 hover:text-pink-400 hover:border-pink-400/50"
              }`}
            >
              <FiHeart className={wishlisted ? "fill-current" : ""} />
            </button>
          </div>

          {/* Highlights */}
          <div className="pt-4 border-t border-white/10 space-y-2 text-xs text-gray-300">
            <div className="flex items-center gap-2">
              <FiTruck className="text-cyan-400" /> Free chilled delivery on orders over ₹199
            </div>
            <div className="flex items-center gap-2">
              <FiCheckCircle className="text-emerald-400" /> 100% authentic factory-sealed beverage
            </div>
          </div>

          {/* Ingredients */}
          {Array.isArray(product.ingredients) && product.ingredients.length > 0 && (
            <div className="pt-4 border-t border-white/10">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Key Ingredients</p>
              <div className="flex flex-wrap gap-2">
                {product.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-gray-300"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Related Drinks */}
      <div className="mt-20">
        <h2 className="text-2xl sm:text-3xl font-black italic uppercase tracking-tight mb-6">
          You May Also <span className="text-cyan-400">Like</span>
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {related.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/product/${item.id}`, { state: { product: item } })}
              className="group bg-[#0b111b] border border-white/10 rounded-3xl p-4 hover:border-cyan-400/40 cursor-pointer transition-all"
            >
              <div className="h-36 rounded-2xl overflow-hidden bg-black/40 mb-3">
                <img
                  src={getImageUrl(item.img || item.bottleImage)}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <p className="text-sm font-black uppercase italic truncate group-hover:text-cyan-300">{item.title}</p>
              <p className="text-cyan-400 font-bold text-sm mt-1">₹{item.price}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
