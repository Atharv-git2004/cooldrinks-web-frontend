import React, { useEffect } from "react";
import { Routes, Route, useLocation, Navigate, Outlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { useAuth } from "./context/AuthContext";
import { API_BASE_URL } from "./config/api";

// Layout Components
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import BottomNav from "./components/layout/BottomNav";

// User & Auth Pages
import Home from "./pages/Home";
import Flavors from "./pages/Flavors";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Admin Pages
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AddProduct from "./admin/AddProduct";
import ManageProducts from "./admin/ManageProducts";
import HomeManager from "./admin/HomeManager";
import ManageOrders from "./admin/ManageOrders";

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;

const PageWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    className="w-full"
  >
    {children}
  </motion.div>
);

const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05080d] flex items-center justify-center text-cyan-400 font-black uppercase italic tracking-widest text-sm">
        Verifying Access...
      </div>
    );
  }

  const isAdmin = user && user.role && user.role.toLowerCase() === "admin";
  if (!isAdmin) return <Navigate to="/login" replace />;

  return <Outlet />;
};

function App() {
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const urlToken = queryParams.get("token");
    const urlUser = queryParams.get("user");

    if (urlToken && urlUser) {
      try {
        const parsedUser = JSON.parse(decodeURIComponent(urlUser));
        login(parsedUser, urlToken);
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (error) {
        console.error("Error parsing user data from URL:", error);
      }
    }
  }, [login]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  const isAdminPath = location.pathname.startsWith("/admin");
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="bg-[#05080d] min-h-screen text-white selection:bg-cyan-400 selection:text-black flex flex-col overflow-x-hidden">
      {!isAdminPath && !isAuthPage && <Navbar />}

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
            <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
            <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
            <Route path="/flavors" element={<PageWrapper><Flavors /></PageWrapper>} />
            <Route path="/product/:id" element={<PageWrapper><ProductDetail /></PageWrapper>} />
            <Route path="/cart" element={<PageWrapper><Cart /></PageWrapper>} />
            <Route path="/wishlist" element={<PageWrapper><Wishlist /></PageWrapper>} />
            <Route path="/checkout" element={<PageWrapper><Checkout /></PageWrapper>} />
            <Route path="/orders" element={<PageWrapper><Orders /></PageWrapper>} />
            <Route path="/about" element={<PageWrapper><About /></PageWrapper>} />
            <Route path="/contact" element={<PageWrapper><Contact /></PageWrapper>} />
            <Route path="/profile" element={<PageWrapper><Profile /></PageWrapper>} />

            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<PageWrapper><AdminDashboard /></PageWrapper>} />
                <Route path="add" element={<PageWrapper><AddProduct /></PageWrapper>} />
                <Route path="manage" element={<PageWrapper><ManageProducts /></PageWrapper>} />
                <Route path="home" element={<PageWrapper><HomeManager /></PageWrapper>} />
                <Route path="orders" element={<PageWrapper><ManageOrders /></PageWrapper>} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      {!isAdminPath && !isAuthPage && (
        <>
          <Footer />
          <BottomNav />
        </>
      )}
    </div>
  );
}

export default App;
