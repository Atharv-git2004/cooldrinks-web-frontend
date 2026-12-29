import React, { useState } from "react";
import { FiPlusCircle, FiLoader } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { useToast } from "../context/ToastContext";

const AddProduct = () => {
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    tagline: "ARCTIC EDITION",
    title: "",
    subtitle: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Citrus",
    volume: "330 ml",
    calories: "120 kcal",
    img: "/drinks/sprite.jpg",
    bgColor: "#06b6d4",
    accentColor: "#ffffff",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/products`, {
        ...formData,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
      });
      showToast(`${formData.title} added to Arctic Sip!`, "success");
      setFormData({
        tagline: "ARCTIC EDITION",
        title: "",
        subtitle: "",
        description: "",
        price: "",
        originalPrice: "",
        category: "Citrus",
        volume: "330 ml",
        calories: "120 kcal",
        img: "/drinks/sprite.jpg",
        bgColor: "#06b6d4",
        accentColor: "#ffffff",
      });
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to add product. Check backend.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0b111b] p-5 sm:p-8 rounded-3xl border border-white/10 text-white max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight flex items-center gap-3">
          <FiPlusCircle className="text-cyan-400" /> Add <span className="text-cyan-400">Flavor</span>
        </h1>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
          Publish a new chilled drink to Arctic Sip
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            required
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Drink Title (e.g. Arctic Berry Fizz)"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
          <input
            name="subtitle"
            value={formData.subtitle}
            onChange={handleChange}
            placeholder="Subtitle (e.g. Crisp Sparkling Berry)"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none text-white"
          >
            {["Citrus", "Cola", "Energy", "Fruit", "Zero Sugar"].map((c) => (
              <option key={c} value={c} className="bg-[#0b111b]">{c}</option>
            ))}
          </select>
          <input
            name="volume"
            value={formData.volume}
            onChange={handleChange}
            placeholder="330 ml"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
          <input
            name="calories"
            value={formData.calories}
            onChange={handleChange}
            placeholder="120 kcal"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <input
            required
            type="number"
            min="1"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="Selling Price (₹)"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
          <input
            type="number"
            min="1"
            name="originalPrice"
            value={formData.originalPrice}
            onChange={handleChange}
            placeholder="Original MRP (₹)"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
        </div>

        <textarea
          rows="3"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Drink description..."
          className="w-full bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none resize-none"
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <input
            name="img"
            value={formData.img}
            onChange={handleChange}
            placeholder="Image URL or /drinks/sprite.jpg"
            className="bg-black/50 border border-white/10 rounded-2xl p-3.5 text-sm focus:border-cyan-400 outline-none"
          />
          <div className="flex items-center gap-3 bg-black/50 border border-white/10 rounded-2xl px-4 py-2">
            <input
              type="color"
              name="bgColor"
              value={formData.bgColor}
              onChange={handleChange}
              className="w-8 h-8 rounded bg-transparent border-0 cursor-pointer"
            />
            <span className="text-xs font-mono text-gray-300 uppercase">Theme: {formData.bgColor}</span>
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50"
        >
          {loading ? <><FiLoader className="animate-spin" /> Adding...</> : <><FiPlusCircle /> Add Product</>}
        </button>
      </form>
    </div>
  );
};

export default AddProduct;
