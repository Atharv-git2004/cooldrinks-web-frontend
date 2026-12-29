import React, { useState, useEffect } from "react";
import { FiUpload, FiCheck, FiEdit2, FiTrash2, FiX } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL, getImageUrl } from "../config/api";
import { heroSlidesData } from "../data/flavors";
import { useToast } from "../context/ToastContext";

const HomeManager = () => {
  const { showToast } = useToast();
  const [homeData, setHomeData] = useState({
    mainTitle: "",
    subTitle: "",
    description: "",
    image: null,
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [carouselItems, setCarouselItems] = useState(heroSlidesData);
  const [editingId, setEditingId] = useState(null);
  const [isDemo, setIsDemo] = useState(false);

  const fetchHomeData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/home/get`, { timeout: 4500 });
      if (Array.isArray(response.data) && response.data.length > 0) {
        setCarouselItems(response.data);
        setIsDemo(false);
      } else {
        setCarouselItems(heroSlidesData);
        setIsDemo(true);
      }
    } catch {
      setCarouselItems(heroSlidesData);
      setIsDemo(true);
    }
  };

  useEffect(() => {
    fetchHomeData();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setHomeData({ ...homeData, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setHomeData({ mainTitle: "", subTitle: "", description: "", image: null });
    setPreview(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    if (editingId) formData.append("id", editingId);
    formData.append("mainTitle", homeData.mainTitle);
    formData.append("subTitle", homeData.subTitle);
    formData.append("description", homeData.description);
    if (homeData.image) formData.append("image", homeData.image);

    try {
      await axios.post(`${API_BASE_URL}/api/home/update`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      showToast(editingId ? "Hero slide updated!" : "New hero slide added!", "success");
      resetForm();
      fetchHomeData();
    } catch {
      showToast("Could not reach backend to save slide.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id || item.id);
    setHomeData({
      mainTitle: item.mainTitle || "",
      subTitle: item.subTitle || "",
      description: item.description || "",
      image: null,
    });
    setPreview(getImageUrl(item.imageUrl));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this hero slide?")) return;
    try {
      if (!isDemo) {
        await axios.delete(`${API_BASE_URL}/api/home/delete/${id}`);
      }
      setCarouselItems((prev) => prev.filter((item) => (item._id || item.id) !== id));
      if (editingId === id) resetForm();
      showToast("Slide deleted", "info");
    } catch {
      showToast("Failed to delete slide", "error");
    }
  };

  return (
    <div className="text-white space-y-10">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black italic uppercase tracking-tight">
          Hero <span className="text-cyan-400">Manager</span>
        </h1>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
          {isDemo ? "Showing default Arctic Sip slides" : "Live Home Slider Slides"}
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleUpdate}
          className="bg-[#0b111b] border border-white/10 p-6 sm:p-8 rounded-3xl space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Main Heading (e.g. Arctic Sip)"
            value={homeData.mainTitle}
            onChange={(e) => setHomeData({ ...homeData, mainTitle: e.target.value })}
            className="w-full bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none font-bold"
          />
          <input
            type="text"
            required
            placeholder="Sub Heading (e.g. Sub-Zero Refreshment)"
            value={homeData.subTitle}
            onChange={(e) => setHomeData({ ...homeData, subTitle: e.target.value })}
            className="w-full bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm"
          />
          <textarea
            rows="3"
            required
            placeholder="Slide description..."
            value={homeData.description}
            onChange={(e) => setHomeData({ ...homeData, description: e.target.value })}
            className="w-full bg-black/50 border border-white/10 p-3.5 rounded-2xl focus:border-cyan-400 outline-none text-sm resize-none"
          />
          <label className="flex flex-col items-center justify-center h-28 bg-black/40 border-2 border-dashed border-white/15 rounded-2xl cursor-pointer hover:border-cyan-400/50 transition-all text-xs text-gray-400">
            <FiUpload className="text-xl mb-1 text-cyan-400" />
            <span>{homeData.image ? homeData.image.name : "Upload slide image"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </label>

          <div className="flex gap-3">
            <button
              disabled={loading}
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FiCheck /> {loading ? "Saving..." : editingId ? "Update Slide" : "Add Slide"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-5 rounded-2xl bg-white/10 text-xs font-bold uppercase flex items-center gap-1"
              >
                <FiX /> Cancel
              </button>
            )}
          </div>
        </form>

        <div className="bg-gradient-to-br from-[#07212e] to-[#08241d] border border-cyan-500/20 rounded-3xl p-8 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-300 mb-3">Live Preview</span>
          <h2 className="text-3xl sm:text-5xl font-black italic uppercase">{homeData.mainTitle || "Arctic Sip"}</h2>
          <p className="text-cyan-300 font-bold text-sm mt-1">{homeData.subTitle || "Sub-Zero Refreshment"}</p>
          <p className="text-xs text-gray-300 max-w-xs mt-2">{homeData.description || "Slide description preview..."}</p>
          <div className="w-40 h-40 rounded-3xl overflow-hidden bg-black/30 border border-white/10 mt-5 flex items-center justify-center">
            {preview ? (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <span className="text-xs text-gray-500 uppercase">No Image</span>
            )}
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-black italic uppercase mb-4">Existing Slides ({carouselItems.length})</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {carouselItems.map((item) => {
            const id = item._id || item.id;
            return (
              <div key={id} className="bg-[#0b111b] border border-white/10 p-5 rounded-3xl flex flex-col">
                <div className="h-36 rounded-2xl overflow-hidden bg-black/40 mb-4">
                  <img src={getImageUrl(item.imageUrl)} alt={item.mainTitle} className="w-full h-full object-cover" />
                </div>
                <h4 className="text-lg font-black italic uppercase">{item.mainTitle}</h4>
                <p className="text-xs text-cyan-400 font-bold mb-4">{item.subTitle}</p>
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => handleEdit(item)}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-cyan-400 hover:text-black rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FiEdit2 /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(id)}
                    className="flex-1 py-2.5 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-xl text-xs font-bold uppercase flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HomeManager;
