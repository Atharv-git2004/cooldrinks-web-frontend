import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { FiMail, FiLock, FiUser, FiArrowRight, FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";

const Register = () => {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    if (formData.password !== formData.confirmPassword) {
      setStatus({ type: "error", message: "Passwords do not match!" });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/users/register`,
        {
          username: formData.username,
          email: formData.email,
          password: formData.password,
        },
        { withCredentials: true }
      );
      const data = response.data;

      if (data.success) {
        login(data.user, data.token);
        setStatus({ type: "success", message: "Account created! Welcome to Arctic Sip." });
        setTimeout(() => navigate("/"), 1200);
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Registration failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/api/users/google`;
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#05080d] text-white px-4 py-10 overflow-hidden">
      <div className="absolute top-10 right-1/4 w-96 h-96 bg-cyan-500/15 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-96 h-96 bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-20 w-full max-w-lg"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-cyan-400 mb-6 transition-colors"
        >
          <FiArrowLeft /> Back to Store
        </Link>

        <div className="bg-[#0b111b]/90 backdrop-blur-2xl p-7 sm:p-10 rounded-[2rem] border border-white/10 shadow-2xl">
          <div className="text-center mb-7">
            <span className="inline-block text-cyan-300 font-black tracking-[0.25em] uppercase text-[10px] bg-cyan-500/10 py-1.5 px-5 rounded-full border border-cyan-500/25">
              Join Arctic Sip
            </span>
            <h2 className="text-3xl sm:text-4xl font-black italic uppercase mt-4 tracking-tight">
              Create <span className="text-cyan-400">Account</span>
            </h2>
          </div>

          <form onSubmit={handleRegister} autoComplete="off" className="space-y-4">
            {status.message && (
              <div
                className={`p-3.5 rounded-xl text-center text-xs font-bold flex items-center justify-center gap-2 border ${
                  status.type === "success"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                    : "bg-red-500/15 text-red-300 border-red-400/30"
                }`}
              >
                {status.type === "success" && <FiCheckCircle />}
                {status.message}
              </div>
            )}

            <div className="relative">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="text"
                name="username"
                value={formData.username}
                required
                autoComplete="off"
                placeholder="Full Name"
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-sm"
              />
            </div>

            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                required
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                autoComplete="off"
                placeholder="Email Address"
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-sm"
              />
            </div>

            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="password"
                name="password"
                value={formData.password}
                required
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                autoComplete="new-password"
                placeholder="Create Password"
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-sm"
              />
            </div>

            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                required
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                autoComplete="new-password"
                placeholder="Confirm Password"
                onChange={handleChange}
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-sm"
              />
            </div>

            <button
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase tracking-widest rounded-2xl hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-xs mt-2"
            >
              {loading ? "Creating Account..." : <>Get Started <FiArrowRight /></>}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px bg-white/10 flex-1" />
            <span className="text-gray-500 text-[10px] uppercase tracking-widest font-bold">Or</span>
            <div className="h-px bg-white/10 flex-1" />
          </div>

          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full py-3.5 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 text-sm"
          >
            <FcGoogle className="text-xl" /> Sign up with Google
          </button>

          <p className="text-center mt-6 text-gray-400 text-xs">
            Already have an account?{" "}
            <Link to="/login" className="text-cyan-400 font-bold hover:underline">
              Log in here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
