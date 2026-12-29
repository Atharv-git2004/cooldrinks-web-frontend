import React, { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiArrowRight, FiZap } from "react-icons/fi";
import { heroSlidesData } from "../../data/flavors";
import { getImageUrl } from "../../config/api";
import DrinkBottle from "./DrinkBottle";
import Button from "../ui/Button";

const swipeConfidenceThreshold = 8000;
const swipePower = (offset, velocity) => Math.abs(offset) * velocity;

const HeroCarousel = ({ onColorChange, heroData }) => {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);

  const displayData = useMemo(() => {
    const source = Array.isArray(heroData) && heroData.length > 0 ? heroData : heroSlidesData;
    const vibrantColors = ["#06b6d4", "#dc2626", "#16a34a", "#ea580c", "#2563eb"];

    return source.map((item, idx) => ({
      id: item._id || item.id || `slide-${idx}`,
      title: item.mainTitle || item.title || "Arctic Sip",
      subtitle: item.subTitle || item.subtitle || "Sub-Zero Refreshment",
      description:
        item.description ||
        "Discover curated ice-cold sodas, energy boosts, and sparkling fruit classics delivered frosty to your door.",
      bottleImage: getImageUrl(item.imageUrl || item.image || item.bottleImage, "/drinks/sprite.jpg"),
      bgColor: item.bgColor || vibrantColors[idx % vibrantColors.length],
      badge: item.badge || "Arctic Sip Signature",
    }));
  }, [heroData]);

  const safeIndex = index % displayData.length;
  const current = displayData[safeIndex];

  const nextSlide = useCallback(() => {
    setDirection(1);
    setIndex((prev) => (prev + 1) % displayData.length);
  }, [displayData.length]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    setIndex((prev) => (prev - 1 + displayData.length) % displayData.length);
  }, [displayData.length]);

  useEffect(() => {
    if (onColorChange && current) {
      onColorChange(current.bgColor);
    }
  }, [current, onColorChange]);

  useEffect(() => {
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [safeIndex, nextSlide]);

  if (!current) return null;

  return (
    <section className="relative w-full min-h-[calc(100dvh-96px)] flex flex-col justify-center overflow-hidden py-6 sm:py-10">
      {/* Watermark Text */}
      <div className="absolute inset-0 flex items-center justify-center z-0 overflow-hidden pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.span
            key={current.title}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 0.045, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.6 }}
            className="text-[28vw] md:text-[20vw] font-black italic text-white uppercase leading-none select-none whitespace-nowrap"
          >
            {current.title.split(" ")[0]}
          </motion.span>
        </AnimatePresence>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        onDragEnd={(e, { offset, velocity }) => {
          const swipe = swipePower(offset.x, velocity.x);
          if (swipe < -swipeConfidenceThreshold) nextSlide();
          else if (swipe > swipeConfidenceThreshold) prevSlide();
        }}
        className="w-full max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center relative z-20 cursor-grab active:cursor-grabbing"
      >
        {/* Text Content */}
        <div className="order-2 lg:order-1 flex flex-col items-center lg:items-start text-center lg:text-left">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: direction >= 0 ? 35 : -35 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction >= 0 ? -35 : 35 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center lg:items-start"
            >
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 backdrop-blur-md border border-white/15 text-[10px] font-black tracking-[0.25em] uppercase mb-4 text-cyan-300"
              >
                <FiZap className="text-xs" /> {current.badge}
              </span>

              <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black italic uppercase tracking-tighter leading-[0.95] text-white">
                {current.title}
                <span
                  className="block mt-2 text-xl sm:text-3xl xl:text-4xl font-bold not-italic tracking-tight"
                  style={{ color: current.bgColor }}
                >
                  {current.subtitle}
                </span>
              </h1>

              <p className="mt-4 sm:mt-6 text-sm sm:text-base max-w-md text-gray-300/85 leading-relaxed">
                {current.description}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4 mt-7 sm:mt-8">
                <Button onClick={() => navigate("/flavors")} variant="primary">
                  Shop Flavors <FiArrowRight />
                </Button>
                <Button onClick={() => navigate("/flavors?category=Zero%20Sugar")} variant="secondary">
                  Zero Sugar
                </Button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Visual Card */}
        <div className="order-1 lg:order-2 flex justify-center items-center">
          <DrinkBottle
            bottleImage={current.bottleImage}
            title={current.title}
            id={current.id}
            accentColor={current.bgColor}
          />
        </div>
      </motion.div>

      {/* Responsive Controls (Works on Mobile & Desktop) */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 mt-6 lg:mt-10 flex items-center justify-center lg:justify-between relative z-30">
        <div className="hidden lg:flex items-center gap-6 text-[11px] font-bold uppercase tracking-[0.25em] text-white/40">
          <span>30-Min Cold Delivery</span>
          <span className="w-1 h-1 rounded-full bg-cyan-400" />
          <span>16+ Curated Drinks</span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 bg-[#070d16]/85 backdrop-blur-xl px-3 py-2 rounded-full border border-white/10 shadow-xl">
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all active:scale-95"
          >
            <FiChevronLeft className="text-lg" />
          </button>

          <div className="flex items-center gap-2">
            {displayData.map((_, i) => (
              <button
                key={i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => {
                  setDirection(i > safeIndex ? 1 : -1);
                  setIndex(i);
                }}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  width: i === safeIndex ? 24 : 7,
                  backgroundColor: i === safeIndex ? current.bgColor : "rgba(255,255,255,0.22)",
                }}
              />
            ))}
          </div>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-all active:scale-95"
          >
            <FiChevronRight className="text-lg" />
          </button>
        </div>

        <div className="hidden lg:block font-black italic text-xl text-white/30">
          <span className="text-white">0{safeIndex + 1}</span> / 0{displayData.length}
        </div>
      </div>
    </section>
  );
};

export default HeroCarousel;
