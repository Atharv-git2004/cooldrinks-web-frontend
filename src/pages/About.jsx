import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiZap, FiTruck, FiShield, FiArrowRight } from "react-icons/fi";

const About = () => {
  return (
    <div className="pt-28 sm:pt-32 pb-20 px-4 sm:px-6 max-w-6xl mx-auto text-white space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-[#071b26] via-[#0b111b] to-[#071e1a] border border-cyan-500/20 p-8 sm:p-14 rounded-[2rem] text-center"
      >
        <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-black uppercase tracking-[0.25em] mb-5">
          Our Story
        </span>
        <h1 className="text-4xl sm:text-6xl font-black mb-5 tracking-tighter italic uppercase">
          Arctic <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400">Sip</span>
        </h1>
        <p className="text-sm sm:text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto">
          Founded with a simple obsession — every beverage deserves to hit your hands ice-cold and crisp. Arctic Sip curates iconic sodas, functional energy drinks, sparkling fruit fizz, and zero-sugar favorites delivered straight through our cold-chain network.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
          {[
            { val: "16+", label: "Curated Drinks" },
            { val: "50K+", label: "Happy Sippers" },
            { val: "28m", label: "Avg Cold Delivery" },
            { val: "24/7", label: "Customer Care" },
          ].map((s) => (
            <div key={s.label} className="p-4 rounded-2xl bg-black/35 border border-white/10">
              <h4 className="text-3xl font-black italic text-cyan-400">{s.val}</h4>
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            icon: FiTruck,
            title: "Sub-Zero Logistics",
            desc: "Every order is sealed in insulated cold sleeves so your cans arrive frosty even in peak summer heat.",
          },
          {
            icon: FiShield,
            title: "100% Authentic Stock",
            desc: "We source directly from official bottlers and authorized distributors with strict batch freshness checks.",
          },
          {
            icon: FiZap,
            title: "Built For Every Vibe",
            desc: "Whether it's a house party, coding marathon, workout, or movie night — we've got your flavor chilled.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="p-6 sm:p-8 rounded-3xl bg-[#0b111b] border border-white/10 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-400/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300 text-xl">
              <Icon />
            </div>
            <h3 className="text-xl font-black italic uppercase">{title}</h3>
            <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link
          to="/flavors"
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase text-xs tracking-widest hover:brightness-110 transition-all shadow-lg shadow-cyan-500/20"
        >
          Explore All Flavors <FiArrowRight />
        </Link>
      </div>
    </div>
  );
};

export default About;
