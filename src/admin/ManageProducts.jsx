import React, { useState, useEffect } from "react";
import { FiEdit2, FiTrash2, FiRefreshCw, FiX, FiUpload } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL, getImageUrl } from "../config/api";
import { flavorsData } from "../data/flavors";
import { useToast } from "../context/ToastContext";

const ManageProducts = () => {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editForm, setEditForm] = useState({
    tagline: "",
    title: "",
    subtitle: "",
    description: "",
    price: "",
    originalPrice: "",
    category: "Citrus",
    volume: "330 ml",
    bgColor: "#06b6d4",
    accentColor: "#ffffff",
  });
  const [editImage, setEditImage] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/products`, { timeout: 4500 });
      const data = Array.isArray(response.data) ? response.data : response.data?.products || [];
      if (data.length > 0) {
        setProducts(data);
        setIsDemo(false);
      } else {
        setProducts(flavorsData);
        setIsDemo(true);
      }
    } catch {
      setProducts(flavorsData);
      setIsDemo(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (item) => {
    const id = item._id || item.id;
    if (!window.confirm(`Delete ${item.title}?`)) return;
    try {
      if (!isDemo && item._id) {
        await axios.delete(`${API_BASE_URL}/api/products/${id}`);
      }
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));
      showToast(`${item.title} removed`, "info");
    } catch {
      showToast("Failed to delete product", "error");
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setEditForm({
      tagline: product.tagline || "",
      title: product.title || "",
      subtitle: product.subtitle || "",
      description: product.description || "",
      price: product.price || "",
      originalPrice: product.originalPrice || "",
      category: product.category || "Citrus",
      volume: product.volume || "330 ml",
      bgColor: product.bgColor || "#06b6d4",
      accentColor: product.accentColor || "#ffffff",
    });
    setEditImage(null);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    const id = editingProduct._id || editingProduct.id;
    try {
      if (!isDemo && editingProduct._id) {
        const formData = new FormData();
        Object.entries(editForm).forEach(([k, v]) => formData.append(k, v));
        if (editImage) formData.append("image", editImage);

        const res = await axios.put(`${API_BASE_URL}/api/products/${id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        setProducts((prev) => prev.map((p) => ((p._id || p.id) === id ? res.data.product : p)));
      } else {
        setProducts((prev) => prev.map((p) => ((p._id || p.id) === id ? { ...p, ...editForm, price: Number(editForm.price) } : p)));
      }
      showToast("Product updated successfully!", "success");
      setEditingProduct(null);
    } catch {
      showToast("Failed to update product", "error");
    }
  };

  return (
    <div className="bg-[#0b111b] p-5 sm:p-8 rounded-3xl border border-white/10 text-white">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight">
            Manage <span className="text-cyan-400">Inventory</span>
          </h1>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
            {products.length} drinks • {isDemo ? "Demo Preview" : "Live Database"}
          </p>
        </div>
        <button
          onClick={fetchProducts}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold uppercase hover:bg-white/10"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-400 text-sm">Loading inventory...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[520px]">
            <thead>
              <tr className="text-gray-400 uppercase text-[10px] tracking-widest border-b border-white/10">
                <th className="pb-3">Drink</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Volume</th>
                <th className="pb-3">Price</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((item) => (
                <tr key={item._id || item.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={getImageUrl(item.img || item.bottleImage)}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/drinks/sprite.jpg";
                        }}
                        className="w-11 h-11 rounded-xl object-cover border border-white/10 shrink-0"
                      />
                      <span className="font-black uppercase italic text-sm">{item.title}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-xs text-gray-300">{item.category || "Chilled"}</td>
                  <td className="py-3.5 text-xs text-gray-400">{item.volume || "330 ml"}</td>
                  <td className="py-3.5 text-cyan-400 font-bold text-sm">₹{item.price}</td>
                  <td className="py-3.5 text-right space-x-2">
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-2.5 bg-white/5 text-gray-300 rounded-xl hover:text-cyan-400 hover:bg-cyan-400/10"
                      aria-label="Edit"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(item)}
                      className="p-2.5 bg-white/5 text-gray-300 rounded-xl hover:text-red-400 hover:bg-red-500/10"
                      aria-label="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0b111b] border border-white/15 w-full max-w-xl rounded-3xl p-6 text-white relative my-8">
            <button
              onClick={() => setEditingProduct(null)}
              className="absolute top-5 right-5 p-2 bg-white/5 rounded-full hover:bg-white/10"
            >
              <FiX />
            </button>
            <h3 className="text-2xl font-black uppercase italic text-cyan-400 mb-5">Edit Flavor</h3>

            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="Title"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none"
                />
                <input
                  value={editForm.category}
                  onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                  placeholder="Category"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                  placeholder="Price"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none"
                />
                <input
                  type="number"
                  value={editForm.originalPrice}
                  onChange={(e) => setEditForm({ ...editForm, originalPrice: e.target.value })}
                  placeholder="MRP"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none"
                />
                <input
                  value={editForm.volume}
                  onChange={(e) => setEditForm({ ...editForm, volume: e.target.value })}
                  placeholder="330 ml"
                  className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none"
                />
              </div>
              <textarea
                rows="3"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Description"
                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-cyan-400 outline-none resize-none"
              />
              <label className="flex items-center justify-center gap-2 border border-dashed border-white/20 rounded-xl p-3 bg-white/5 cursor-pointer text-xs text-gray-300">
                <FiUpload /> {editImage ? editImage.name : "Upload replacement image"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setEditImage(e.target.files[0])} />
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-5 py-2.5 bg-white/5 rounded-xl text-xs font-bold uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black rounded-xl text-xs font-black uppercase"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
