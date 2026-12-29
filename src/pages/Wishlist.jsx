import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiTrash2, FiHeart, FiArrowLeft, FiShoppingCart } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import {
  addToLocalCart,
  getLocalWishlist,
  saveLocalWishlist,
  toggleLocalWishlist,
  STORE_EVENT,
} from "../utils/store";
import { useToast } from "../context/ToastContext";

const Wishlist = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [wishlistItems, setWishlistItems] = useState(getLocalWishlist());

  const loadWishlist = async () => {
    const local = getLocalWishlist();
    setWishlistItems(local);

    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") return;

    try {
      const res = await axios.get(`${API_BASE_URL}/api/wishlist`, {
        headers: getAuthHeaders(),
        withCredentials: true,
        timeout: 4500,
      });
      const remote = res.data?.items || res.data || [];
      if (Array.isArray(remote) && remote.length > 0 && local.length === 0) {
        setWishlistItems(remote);
        saveLocalWishlist(remote);
      }
    } catch {
      // Local wishlist persists
    }
  };

  useEffect(() => {
    loadWishlist();
    const sync = () => setWishlistItems(getLocalWishlist());
    window.addEventListener(STORE_EVENT, sync);
    return () => window.removeEventListener(STORE_EVENT, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRemove = async (item, e) => {
    if (e) e.stopPropagation();
    const id = String(item.productId || item.id || item._id);
    const { items } = toggleLocalWishlist({ ...item, id });
    setWishlistItems(items);
    showToast("Removed from wishlist", "info");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.delete(`${API_BASE_URL}/api/wishlist/${id}`, {
          headers: getAuthHeaders(),
          withCredentials: true,
        });
      } catch {
        // Already removed locally
      }
    }
  };

  const handleMoveToCart = async (item, e) => {
    if (e) e.stopPropagation();
    addToLocalCart(item, 1);
    const id = String(item.productId || item.id || item._id);
    const { items } = toggleLocalWishlist({ ...item, id });
    setWishlistItems(items);
    showToast(`${item.title} moved to cart`, "success");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.post(
          `${API_BASE_URL}/api/cart/add`,
          { item: { productId: id, title: item.title, price: item.price, img: getImageUrl(item.img), quantity: 1 } },
          { headers: getAuthHeaders(), withCredentials: true }
        );
        await axios.delete(`${API_BASE_URL}/api/wishlist/${id}`, {
          headers: getAuthHeaders(),
          withCredentials: true,
        });
      } catch {
        // Local stores already updated
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#05080d] text-white pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-300 hover:text-pink-400 transition-all font-bold uppercase text-xs tracking-widest bg-white/5 py-2 px-4 rounded-full border border-white/10"
        >
          <FiArrowLeft /> Back
        </button>
        <h1 className="text-2xl sm:text-4xl font-black italic uppercase tracking-tight">
          Your <span className="text-pink-400">Wishlist</span> ({wishlistItems.length})
        </h1>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 px-6 flex flex-col items-center gap-5 bg-[#0b111b] border border-white/10 rounded-[2rem]">
          <div className="w-20 h-20 rounded-full bg-pink-500/10 border border-pink-400/20 flex items-center justify-center text-pink-400 text-4xl">
            <FiHeart />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black italic uppercase">Your Wishlist is Empty</h2>
          <p className="text-gray-400 text-sm max-w-sm">Tap the heart icon on any drink to save your favorite flavors here.</p>
          <button
            onClick={() => navigate("/flavors")}
            className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black rounded-full uppercase text-xs tracking-widest hover:brightness-110 transition-all"
          >
            Discover Flavors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          <AnimatePresence>
            {wishlistItems.map((item) => {
              const id = String(item.productId || item.id || item._id);
              return (
                <motion.div
                  key={id}
                  layout
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  onClick={() => navigate(`/product/${id}`, { state: { product: item } })}
                  className="group flex flex-col p-5 bg-[#0b111b] border border-white/10 rounded-3xl hover:border-pink-400/40 transition-all cursor-pointer"
                >
                  <div className="w-full h-44 rounded-2xl overflow-hidden bg-black/40 mb-4">
                    <img
                      src={getImageUrl(item.img || item.bottleImage)}
                      alt={item.title}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/drinks/sprite.jpg";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <h3 className="text-lg font-black italic uppercase truncate">{item.title}</h3>
                  <p className="text-cyan-400 font-black text-xl mt-1 mb-4">₹{item.price}</p>

                  <div className="flex gap-2.5 mt-auto">
                    <button
                      onClick={(e) => handleMoveToCart(item, e)}
                      className="flex-1 py-3 bg-cyan-400/15 text-cyan-300 border border-cyan-400/25 rounded-xl hover:bg-cyan-400 hover:text-black font-black uppercase text-[10px] tracking-widest flex items-center justify-center gap-1.5 transition-all"
                    >
                      <FiShoppingCart /> Move to Cart
                    </button>
                    <button
                      onClick={(e) => handleRemove(item, e)}
                      className="p-3 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all"
                      aria-label="Remove"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default Wishlist;
