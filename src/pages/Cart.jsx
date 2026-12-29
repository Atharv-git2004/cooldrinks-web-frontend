import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiTrash2, FiShoppingBag, FiArrowLeft, FiMinus, FiPlus, FiTag } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import {
  getLocalCart,
  removeFromLocalCart,
  updateLocalCartQty,
  saveLocalCart,
  STORE_EVENT,
} from "../utils/store";
import { useToast } from "../context/ToastContext";

const Cart = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState(getLocalCart());
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);

  const loadCart = async () => {
    const local = getLocalCart();
    setCartItems(local);

    const token = localStorage.getItem("token");
    if (!token || token === "undefined" || token === "null") return;

    try {
      const res = await axios.get(`${API_BASE_URL}/api/cart`, {
        headers: getAuthHeaders(),
        withCredentials: true,
        timeout: 4500,
      });
      const remote = res.data?.cart?.items || res.data?.items || res.data || [];
      if (Array.isArray(remote) && remote.length > 0 && local.length === 0) {
        setCartItems(remote);
        saveLocalCart(remote);
      }
    } catch {
      // Keep local cart seamlessly
    }
  };

  useEffect(() => {
    loadCart();
    const sync = () => setCartItems(getLocalCart());
    window.addEventListener(STORE_EVENT, sync);
    return () => window.removeEventListener(STORE_EVENT, sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleQtyChange = async (item, delta) => {
    const id = item._id || item.productId || item.id;
    const nextQty = Math.max(1, (Number(item.quantity) || 1) + delta);
    const updated = updateLocalCartQty(id, nextQty);
    setCartItems(updated);

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.put(`${API_BASE_URL}/api/cart/${id}`, { quantity: nextQty }, { headers: getAuthHeaders() });
      } catch {
        // Local cart updated
      }
    }
  };

  const handleRemove = async (item, e) => {
    e.stopPropagation();
    const id = item._id || item.productId || item.id;
    const updated = removeFromLocalCart(id);
    setCartItems(updated);
    showToast("Item removed from cart", "info");

    const token = localStorage.getItem("token");
    if (token && token !== "undefined" && token !== "null") {
      try {
        await axios.delete(`${API_BASE_URL}/api/cart/${id}`, {
          headers: getAuthHeaders(),
          withCredentials: true,
        });
      } catch {
        // Local cart updated
      }
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 49) * (Number(item.quantity) || 1),
    0
  );

  const discount = appliedPromo
    ? appliedPromo.code === "ARCTIC10"
      ? Math.round(subtotal * 0.1)
      : appliedPromo.code === "FIRST50" && subtotal >= 250
        ? 50
        : 0
    : 0;

  const shipping = subtotal === 0 || subtotal >= 199 ? 0 : 29;
  const total = Math.max(0, subtotal - discount + shipping);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "ARCTIC10") {
      setAppliedPromo({ code: "ARCTIC10", label: "10% OFF applied" });
      showToast("Promo ARCTIC10 applied! 10% off.", "success");
    } else if (code === "FIRST50") {
      if (subtotal < 250) {
        showToast("Add items worth ₹250+ to use FIRST50", "info");
        return;
      }
      setAppliedPromo({ code: "FIRST50", label: "₹50 OFF applied" });
      showToast("Promo FIRST50 applied! ₹50 off.", "success");
    } else {
      showToast("Invalid code. Try ARCTIC10 or FIRST50", "error");
    }
  };

  return (
    <div className="min-h-screen bg-[#05080d] text-white pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-all font-bold uppercase text-xs tracking-widest bg-white/5 py-2 px-4 rounded-full border border-white/10"
        >
          <FiArrowLeft /> Back
        </button>
        <h1 className="text-2xl sm:text-4xl font-black italic uppercase tracking-tight text-white">
          Your <span className="text-cyan-400">Cart</span> ({cartItems.reduce((s, i) => s + (Number(i.quantity) || 1), 0)})
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20 px-6 flex flex-col items-center gap-5 bg-[#0b111b] border border-white/10 rounded-[2rem]"
        >
          <div className="w-20 h-20 rounded-full bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 text-4xl">
            <FiShoppingBag />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black italic uppercase">Your Cart is Empty</h2>
          <p className="text-gray-400 text-sm max-w-sm">
            Explore our ice-cold lineup of sodas, energy boosts, and fruit fizz favorites.
          </p>
          <button
            onClick={() => navigate("/flavors")}
            className="px-8 py-3.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black rounded-full uppercase text-xs tracking-widest hover:brightness-110 transition-all"
          >
            Browse Flavors
          </button>
        </motion.div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Items List */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cartItems.map((item, idx) => {
                const itemId = item._id || item.productId || item.id || idx;
                const itemPrice = Number(item.price) || 49;
                const itemQty = Number(item.quantity) || 1;

                return (
                  <motion.div
                    key={itemId}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => navigate(`/product/${item.productId || itemId}`, { state: { product: item } })}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 bg-[#0b111b] border border-white/10 hover:border-cyan-400/35 rounded-3xl transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden bg-black/50 border border-white/10 shrink-0">
                        <img
                          src={getImageUrl(item.img || item.bottleImage)}
                          alt={item.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "/drinks/sprite.jpg";
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-xl font-black italic uppercase truncate">{item.title}</h3>
                        <p className="text-xs text-gray-400 mt-0.5">{item.volume || "330 ml"} • {item.category || "Chilled"}</p>
                        <p className="text-cyan-400 font-black text-base mt-1">₹{itemPrice}</p>
                      </div>
                    </div>

                    <div
                      className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center bg-black/50 border border-white/10 rounded-xl overflow-hidden">
                        <button
                          onClick={() => handleQtyChange(item, -1)}
                          className="p-2.5 hover:bg-white/10 transition-colors"
                          aria-label="Decrease"
                        >
                          <FiMinus className="text-xs" />
                        </button>
                        <span className="px-3 text-sm font-black">{itemQty}</span>
                        <button
                          onClick={() => handleQtyChange(item, 1)}
                          className="p-2.5 hover:bg-white/10 transition-colors"
                          aria-label="Increase"
                        >
                          <FiPlus className="text-xs" />
                        </button>
                      </div>

                      <div className="text-right min-w-[60px]">
                        <p className="text-[10px] uppercase text-gray-500 font-bold">Total</p>
                        <p className="font-black text-white">₹{itemPrice * itemQty}</p>
                      </div>

                      <button
                        onClick={(e) => handleRemove(item, e)}
                        className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                        aria-label="Remove item"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Summary Card */}
          <div className="bg-[#0b111b] border border-white/10 rounded-3xl p-6 h-fit lg:sticky lg:top-28 space-y-5">
            <h2 className="text-xl font-black italic uppercase tracking-tight text-cyan-400">Order Summary</h2>

            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <FiTag className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Code: ARCTIC10"
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-xs uppercase text-white"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-cyan-400 hover:text-black text-[10px] font-black uppercase tracking-wider transition-all"
              >
                Apply
              </button>
            </form>

            {appliedPromo && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
                <span>{appliedPromo.code}: {appliedPromo.label}</span>
                <button onClick={() => setAppliedPromo(null)} className="underline text-[10px]">Remove</button>
              </div>
            )}

            <div className="space-y-3 text-sm border-t border-b border-white/10 py-4">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Discount ({appliedPromo.code})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-300">
                <span>Cold Delivery</span>
                <span className={shipping === 0 ? "text-emerald-400 font-bold" : ""}>
                  {shipping === 0 ? "FREE" : `₹${shipping}`}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold uppercase tracking-wider text-gray-400">Grand Total</span>
              <span className="text-3xl font-black italic text-white">₹{total}</span>
            </div>

            <button
              onClick={() =>
                navigate("/checkout", {
                  state: { subtotal, discount, shipping, promoCode: appliedPromo?.code || "", total },
                })
              }
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest hover:brightness-110 transition-all shadow-lg shadow-cyan-500/20"
            >
              Proceed to Checkout
            </button>

            <p className="text-[11px] text-center text-gray-500">
              Try <span className="text-cyan-400 font-bold">ARCTIC10</span> or <span className="text-cyan-400 font-bold">FIRST50</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
