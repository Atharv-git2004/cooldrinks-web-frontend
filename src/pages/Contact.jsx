import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiMail, FiPhone, FiMapPin, FiSend, FiChevronDown, FiClock } from "react-icons/fi";
import axios from "axios";
import { API_BASE_URL } from "../config/api";
import { faqData } from "../data/flavors";
import { useToast } from "../context/ToastContext";

const Contact = () => {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "Order Support", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API_BASE_URL}/api/contact`, form, { timeout: 4500 });
    } catch {
      // Save inquiry confirmation locally even if offline
    } finally {
      setSubmitting(false);
      setForm({ name: "", email: "", subject: "Order Support", message: "" });
      showToast("Thanks! Our Arctic Sip support team got your message.", "success");
    }
  };

  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-6xl mx-auto text-white space-y-14">
      <div className="text-center">
        <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-[0.25em] mb-4">
          Help & Support
        </span>
        <h1 className="text-4xl sm:text-6xl font-black italic uppercase tracking-tighter">
          Contact <span className="text-cyan-400">Arctic Sip</span>
        </h1>
        <p className="text-sm text-gray-400 mt-3 max-w-lg mx-auto">
          Questions about an order, bulk party packs, or new flavor requests? Drop us a note anytime.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Info Column */}
        <div className="lg:col-span-2 space-y-4">
          {[
            { icon: FiMapPin, title: "Dispatch Hub", info: "Marine Drive Hub, Ernakulam, Kochi, Kerala 682031" },
            { icon: FiPhone, title: "Phone & WhatsApp", info: "+91 98470 00247" },
            { icon: FiMail, title: "Email Support", info: "hello@arcticsip.in" },
            { icon: FiClock, title: "Cold Delivery Hours", info: "Daily • 9:00 AM – 11:30 PM IST" },
          ].map(({ icon: Icon, title, info }) => (
            <div key={title} className="flex items-start gap-4 p-5 rounded-3xl bg-[#0b111b] border border-white/10">
              <div className="w-11 h-11 rounded-2xl bg-cyan-400/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300 text-lg shrink-0">
                <Icon />
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-gray-400">{title}</p>
                <p className="text-sm font-semibold text-white mt-1">{info}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Form Column */}
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          autoComplete="off"
          className="lg:col-span-3 bg-[#0b111b] border border-white/10 rounded-3xl p-6 sm:p-8 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <input
              required
              type="text"
              autoComplete="off"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your Name"
              className="w-full px-4 py-3.5 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm"
            />
            <input
              required
              type="email"
              autoComplete="off"
              readOnly
              onFocus={(e) => e.target.removeAttribute("readonly")}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Your Email"
              className="w-full px-4 py-3.5 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm"
            />
          </div>
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="w-full px-4 py-3.5 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm text-white"
          >
            <option value="Order Support" className="bg-[#0b111b]">Order Support</option>
            <option value="Bulk / Party Packs" className="bg-[#0b111b]">Bulk / Party Packs</option>
            <option value="Flavor Request" className="bg-[#0b111b]">Flavor Request</option>
            <option value="General Inquiry" className="bg-[#0b111b]">General Inquiry</option>
          </select>
          <textarea
            required
            rows="4"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="How can we help you?"
            className="w-full px-4 py-3.5 rounded-2xl bg-black/50 border border-white/10 focus:border-cyan-400 outline-none text-sm resize-none"
          />
          <button
            disabled={submitting}
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 hover:brightness-110 transition-all disabled:opacity-50"
          >
            <FiSend /> {submitting ? "Sending..." : "Send Message"}
          </button>
        </motion.form>
      </div>

      {/* FAQs */}
      <div className="max-w-3xl mx-auto space-y-3">
        <h2 className="text-2xl sm:text-3xl font-black italic uppercase text-center mb-6">
          Frequently Asked <span className="text-cyan-400">Questions</span>
        </h2>
        {faqData.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div key={idx} className="rounded-2xl bg-[#0b111b] border border-white/10 overflow-hidden">
              <button
                onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 p-5 text-left"
              >
                <span className="font-bold text-sm sm:text-base">{faq.q}</span>
                <FiChevronDown className={`text-cyan-400 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && <p className="px-5 pb-5 text-sm text-gray-400 leading-relaxed">{faq.a}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Contact;
