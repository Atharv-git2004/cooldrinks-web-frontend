import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiPlusCircle,
  FiList,
  FiLogOut,
  FiEdit3,
  FiPackage,
  FiMenu,
  FiX,
  FiExternalLink,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { ArcticLogo } from "../components/layout/Navbar";

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems = [
    { label: "Dashboard", short: "Stats", path: "/admin", icon: FiGrid },
    { label: "Home Manager", short: "Hero", path: "/admin/home", icon: FiEdit3 },
    { label: "Add Flavor", short: "Add", path: "/admin/add", icon: FiPlusCircle },
    { label: "Manage Items", short: "Items", path: "/admin/manage", icon: FiList },
    { label: "Manage Orders", short: "Orders", path: "/admin/orders", icon: FiPackage },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to exit Arctic Sip Admin?")) {
      await logout();
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#05080d] text-white flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#070d16] border-r border-white/10 p-6 flex-col fixed inset-y-0 left-0 z-40">
        <div className="mb-8">
          <ArcticLogo />
          <p className="text-[10px] uppercase tracking-[0.28em] text-cyan-400 font-bold mt-2 pl-1">
            Admin Console
          </p>
        </div>

        <nav className="flex-1 space-y-1.5">
          {navItems.map(({ label, path, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-bold uppercase text-[11px] tracking-wider ${
                isActive(path)
                  ? "bg-gradient-to-r from-cyan-400 to-emerald-400 text-black shadow-lg shadow-cyan-500/20"
                  : "hover:bg-white/5 text-gray-400 hover:text-white"
              }`}
            >
              <Icon className="text-lg" /> {label}
            </Link>
          ))}
        </nav>

        <div className="space-y-2 pt-4 border-t border-white/10">
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider text-gray-300 bg-white/5 hover:bg-white/10 transition-all"
          >
            <FiExternalLink /> View Store
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 font-bold uppercase text-xs tracking-wider border border-red-500/25 rounded-2xl hover:bg-red-500 hover:text-white transition-all"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 bg-[#070d16]/95 backdrop-blur-xl border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <ArcticLogo />
        <button
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white"
          aria-label="Toggle menu"
        >
          {drawerOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/75 backdrop-blur-sm" onClick={() => setDrawerOpen(false)}>
          <div
            className="absolute top-[65px] right-3 left-3 bg-[#0b111b] border border-white/10 rounded-3xl p-4 space-y-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {navItems.map(({ label, path, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold uppercase text-xs tracking-wider ${
                  isActive(path) ? "bg-cyan-400 text-black" : "bg-white/5 text-gray-300"
                }`}
              >
                <Icon /> {label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
              <Link
                to="/"
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 text-xs font-bold uppercase"
              >
                <FiExternalLink /> Store
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-red-500/15 text-red-400 text-xs font-bold uppercase"
              >
                <FiLogOut /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 sm:p-8 lg:p-10 pb-24 lg:pb-10">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>

      {/* Mobile Admin Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-3 pt-1 pb-safe pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-around bg-[#070d16]/95 backdrop-blur-2xl border border-cyan-500/20 rounded-3xl px-1 py-2 shadow-2xl">
          {navItems.map(({ short, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 rounded-2xl ${
                  active ? "text-cyan-300 bg-cyan-400/15" : "text-white/50"
                }`}
              >
                <Icon className="text-lg" />
                <span className="text-[10px] font-bold mt-0.5">{short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default AdminLayout;
