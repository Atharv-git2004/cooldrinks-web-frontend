import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getImageUrl } from "../../config/api";

const DrinkBottle = ({ bottleImage, title, id, accentColor = "#22d3ee" }) => {
  const imageSrc = getImageUrl(bottleImage, "/drinks/sprite.jpg");

  return (
    <div className="relative flex justify-center items-center w-full h-[290px] sm:h-[380px] lg:h-[470px] overflow-visible">
      {/* Glow orb */}
      <motion.div
        key={`glow-${id}`}
        animate={{ opacity: [0.22, 0.48, 0.22], scale: [0.95, 1.15, 0.95] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ backgroundColor: accentColor }}
        className="absolute w-52 h-52 sm:w-72 sm:h-72 lg:w-96 lg:h-96 blur-[90px] rounded-full z-0"
      />

      {/* Glass frame around bottle */}
      <AnimatePresence mode="wait">
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 40, scale: 0.85, rotate: -6 }}
          animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, y: -30, scale: 0.88, rotate: 6 }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="relative z-10 flex justify-center items-center"
        >
          <motion.div
            animate={{ y: [-8, 8, -8], rotate: [-1.5, 1.5, -1.5] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
            className="w-56 h-56 sm:w-72 sm:h-72 lg:w-88 lg:h-88 rounded-[2.5rem] bg-white/[0.06] backdrop-blur-md border border-white/15 p-4 sm:p-5 shadow-[0_30px_80px_rgba(0,0,0,0.65)] flex items-center justify-center overflow-hidden"
          >
            <img
              src={imageSrc}
              alt={title || "Arctic Sip Beverage"}
              loading="eager"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/drinks/sprite.jpg";
              }}
              className="w-full h-full object-cover rounded-[1.8rem] shadow-2xl"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Dynamic Floor Shadow */}
      <motion.div
        animate={{ opacity: [0.3, 0.55, 0.3], scale: [0.85, 1.1, 0.85] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-2 sm:bottom-4 w-44 sm:w-64 h-6 bg-black/70 blur-xl rounded-full z-0"
      />
    </div>
  );
};

export default DrinkBottle;
