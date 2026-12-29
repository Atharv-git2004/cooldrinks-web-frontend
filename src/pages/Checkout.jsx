import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiCreditCard, FiSmartphone } from "react-icons/fi";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL, getAuthHeaders, getImageUrl } from "../config/api";
import { clearLocalCart, getLocalCart, getLocalOrders, saveLocalOrders } from "../utils/store";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [isOrdered, setIsOrdered] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [items, setItems] = useState([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  useEffect(() => {
    if (location.state?.product) {
      const p = location.state.product;
      setItems([
        {
          id: p._id || p.id,
          productId: p._id || p.id,
          title: p.title,
          price: Number(p.price) || 49,
          quantity: Number(p.quantity) || 1,
          img: getImageUrl(p.img || p.bottleImage || p.displayImage),
          bgColor: p.bgColor || "#06b6d4",
        },
      ]);
    } else {
      setItems(getLocalCart());
    }
  }, [location.state]);

  const subtotal = items.reduce((sum, i) => sum + (Number(i.price) || 49) * (Number(i.quantity) || 1), 0);
  const discount = location.state?.product ? 0 : Number(location.state?.discount || 0);
  const promoCode = location.state?.product ? "" : location.state?.promoCode || "";
  const shipping = subtotal === 0 || subtotal >= 199 ? 0 : 29;
  const totalAmount = Math.max(0, subtotal - discount + shipping);

  const handleOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast("Your cart is empty!", "error");
      return;
    }

    setSubmitting(true);
    const orderId = `AS-${Date.now().toString().slice(-6)}`;
    const newOrder = {
      id: orderId,
      orderId,
      customerName: name,
      email,
      address,
      phone,
      items,
      subtotal,
      discount,
      promoCode,
      total: totalAmount,
      paymentMethod,
      status: "Pending",
      date: new Date().toLocaleDateString("en-IN"),
    };

    try {
      await axios.post(`${API_BASE_URL}/api/orders`, newOrder, {
        headers: getAuthHeaders(),
        withCredentials: true,
        timeout: 4500,
      });
    } catch {
      // Order saved locally even when backend is unreachable
    }

    const existing = getLocalOrders();
    saveLocalOrders([...existing, newOrder]);

    if (!location.state?.product) {
      clearLocalCart();
      const token = localStorage.getItem("token");
      if (token && token !== "undefined" && token !== "null") {
        try {
          await axios.delete(`${API_BASE_URL}/api/cart/clear`, { headers: getAuthHeaders() });
        } catch {
          // Ignored
        }
      }
    }

    setPlacedOrderId(orderId);
    setIsOrdered(true);
    setSubmitting(false);
    showToast("Order placed successfully!", "success");

    setTimeout(() => navigate("/orders"), 2800);
  };

  if (isOrdered) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-white bg-[#05080d] p-6 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-emerald-400 text-7xl mb-6">
          <FiCheckCircle />
        </motion.div>
        <h1 className="text-3xl sm:text-5xl font-black uppercase italic mb-2">Order Confirmed!</h1>
        <p className="text-cyan-400 font-mono text-sm mb-3">Order ID: {placedOrderId}</p>
        <p className="text-gray-400 max-w-sm">
          Thank you for ordering from <span className="text-white font-bold">Arctic Sip</span>. Your chilled drinks are being packed!
        </p>
      </div>
    );
  }

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-6xl mx-auto min-h-screen text-white">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-gray-300 hover:text-cyan-400 transition-all mb-8 uppercase text-xs font-bold tracking-widest bg-white/5 px-4 py-2 rounded-full border border-white/10"
      >
        <FiArrowLeft /> Back
      </button>

      <div className="grid lg:grid-cols-3 gap-8 lg:gap-10">
        <div className="lg:col-span-2 space-y-6">
          <h1 className="text-3xl sm:text-4xl font-black uppercase italic tracking-tight">
            Shipping <span className="text-cyan-400">Details</span>
          </h1>

          <form onSubmit={handleOrder} autoComplete="off" className="space-y-5 bg-[#0b111b] border border-white/10 rounded-3xl p-5 sm:p-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Full Name</label>
                <input
                  required
                  type="text"
                  autoComplete="off"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Email Address</label>
                <input
                  required
                  type="email"
                  autoComplete="off"
                  readOnly
                  onFocus={(e) => e.target.removeAttribute("readonly")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Delivery Address</label>
              <textarea
                required
                rows="3"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat, Street, City, Kerala - PIN"
                className="bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Phone Number</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98470 00000"
                  className="bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] uppercase font-black tracking-widest text-gray-400">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm text-white"
                >
                  <option value="Cash on Delivery" className="bg-[#0b111b]">Cash on Delivery</option>
                  <option value="UPI Payment" className="bg-[#0b111b]">UPI (Mock)</option>
                  <option value="Card Payment" className="bg-[#0b111b]">Card Payment (Mock)</option>
                </select>
              </div>
            </div>

            {paymentMethod === "UPI Payment" && (
              <div className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl space-y-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                  <FiSmartphone /> UPI ID
                </h4>
                <input
                  required
                  type="text"
                  placeholder="yourname@okaxis"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl focus:border-cyan-400 outline-none text-sm"
                />
              </div>
            )}

            {paymentMethod === "Card Payment" && (
              <div className="p-4 bg-white/[0.04] border border-white/10 rounded-2xl space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                  <FiCreditCard /> Card Information (Demo)
                </h4>
                <input
                  required
                  type="text"
                  maxLength="19"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 p-3 rounded-xl focus:border-cyan-400 outline-none text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    type="text"
                    maxLength="5"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="bg-black/50 border border-white/10 p-3 rounded-xl focus:border-cyan-400 outline-none text-sm"
                  />
                  <input
                    required
                    type="password"
                    maxLength="3"
                    placeholder="CVV"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className="bg-black/50 border border-white/10 p-3 rounded-xl focus:border-cyan-400 outline-none text-sm"
                  />
                </div>
              </div>
            )}

            <button
              disabled={submitting || items.length === 0}
              type="submit"
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest hover:brightness-110 transition-all disabled:opacity-50 shadow-lg shadow-cyan-500/20"
            >
              {submitting ? "Placing Order..." : `Place Order (₹${totalAmount})`}
            </button>
          </form>
        </div>

        {/* Summary */}
        <div className="bg-[#0b111b] border border-white/10 p-6 rounded-3xl h-fit lg:sticky lg:top-28 space-y-4">
          <h3 className="text-xl font-black italic uppercase text-cyan-400">Your Order</h3>

          {items.length === 0 ? (
            <p className="text-gray-400 text-sm">No items selected.</p>
          ) : (
            <div className="space-y-3 border-b border-white/10 pb-4 max-h-72 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getImageUrl(item.img || item.bottleImage)}
                      alt={item.title}
                      className="w-11 h-11 rounded-xl object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold truncate">{item.title}</p>
                      <p className="text-[11px] text-gray-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold shrink-0">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-300">
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>Discount ({promoCode})</span>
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

          <div className="flex justify-between items-baseline border-t border-white/10 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Total</span>
            <span className="text-3xl font-black italic">₹{totalAmount}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
