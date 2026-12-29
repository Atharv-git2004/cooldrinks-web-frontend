import React from "react";
import { motion } from "framer-motion";

const Button = ({ text, children, onClick, className = "", type = "button", variant = "primary" }) => {
  const variantClasses =
    variant === "primary"
      ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-black border-transparent shadow-[0_10px_30px_rgba(6,182,212,0.28)]"
      : "bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20";

  return (
    <motion.button
      type={type}
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      className={`relative px-7 py-3.5 border font-black tracking-[0.15em] uppercase rounded-full overflow-hidden transition-all duration-300 inline-flex items-center justify-center gap-2 text-xs cursor-pointer ${variantClasses} ${className}`}
    >
      <motion.span
        initial={{ x: "-100%" }}
        whileHover={{ x: "100%" }}
        transition={{ duration: 0.55, ease: "easeInOut" }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children || text || "Explore"}</span>
    </motion.button>
  );
};

export default Button;
