import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiMail, FiLock, FiArrowRight, FiArrowLeft } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { API_BASE_URL } from "../config/api";
import { ArcticLogo } from "../components/layout/Navbar";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/users/login`,
        { email, password },
        { withCredentials: true }
      );
      const data = response.data;

      if (data.success) {
        login(data.user, data.token);
        setStatus({ type: "success", message: "Welcome back to Arctic Sip!" });
        setTimeout(() => {
          const role = data.user.role?.toLowerCase() || "user";
          navigate(role === "admin" ? "/admin" : "/");
        }, 900);
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: err.response?.data?.message || "Invalid credentials or server unreachable.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_BASE_URL}/api/users/google`;
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#05080d] px-4 py-10 overflow-hidden">
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-cyan-500/15 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="relative z-20 w-full max-w-[430px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 hover:text-cyan-400 mb-6 transition-colors"
        >
          <FiArrowLeft /> Back to Store
        </Link>

        <div className="bg-[#0b111b]/90 backdrop-blur-2xl border border-white/10 p-7 sm:p-9 rounded-[2rem] shadow-2xl">
          <div className="flex flex-col items-center text-center mb-8">
            <ArcticLogo compact />
            <h2 className="text-3xl font-black text-white tracking-tight uppercase italic mt-4">
              Arctic <span className="text-cyan-400">Sip</span>
            </h2>
            <p className="text-gray-400 text-[10px] mt-1.5 uppercase tracking-[0.3em] font-bold">
              Sub-Zero Refreshment
            </p>
          </div>

          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4">
            {status.message && (
              <div
                className={`p-3 rounded-xl text-center text-xs font-bold border ${
                  status.type === "success"
                    ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300"
                    : "bg-red-500/15 border-red-400/40 text-red-300"
                }`}
              >
                {status.message}
              </div>
            )}

            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="email"
                name="login_email_field"
                required
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                autoComplete="off"
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-white placeholder:text-gray-500 text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-cyan-400" />
              <input
                type="password"
                name="login_password_field"
                required
                readOnly
                onFocus={(e) => e.target.removeAttribute("readonly")}
                autoComplete="new-password"
                className="w-full bg-black/50 border border-white/10 p-4 pl-11 rounded-2xl focus:border-cyan-400 outline-none text-white placeholder:text-gray-500 text-sm"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-cyan-400 to-emerald-400 text-black font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 hover:brightness-110 active:scale-[0.99] text-xs"
            >
              {loading ? "Signing In..." : <>Login <FiArrowRight /></>}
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
            <FcGoogle className="text-xl" /> Continue with Google
          </button>

          <p className="mt-6 text-center text-xs text-gray-400">
            New to Arctic Sip?{" "}
            <Link to="/register" className="text-cyan-400 font-bold hover:underline">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
