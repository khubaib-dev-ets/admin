import React, { useState } from "react";
import {
  Menu,
  Settings as SettingsIcon,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import MyProfile from "./profile";
import ProfileDropdown from "./ProfileDropdown";

export default function AdminDashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeProfile, setActiveProfile] = useState(false);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user")) || { FirstName: "Admin", LastName: "" });

  // Navigation Logic
  const NavItem = ({ icon, label, path }) => {
    const iconPath = `/assets/icons/${icon}.png`;

    return (
      <NavLink
        to={path}
        end={path === "/dashboard" || path === "/dashboard/"}
        className={({ isActive }) => `
          w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-[13px] transition
          ${isActive
            ? "bg-[#2A6EEA] text-white"
            : "text-white/80 hover:bg-white/10"
          }`}
      >
        {({ isActive }) => (
          <>
            {label === "Settings" ? (
              <SettingsIcon size={18} className={isActive ? "text-white" : "text-white/80"} />
            ) : (
              <img
                src={iconPath}
                className="w-[18px] h-[18px] object-contain"
                alt={label}
                onError={(e) => {
                  e.target.src = "/assets/icons/home.png"; // fallback
                }}
              />
            )}
            <span>{label}</span>
          </>
        )}
      </NavLink>
    );
  };

  return (
    <div
      className="h-screen flex bg-[#ffffff] overflow-hidden"
      style={{ fontFamily: '"DM Sans", sans-serif' }}
    >
      {/* SIDEBAR */}
      {sidebarOpen && (
        <aside
          className="hidden lg:flex flex-col bg-[#121212] text-white w-64 h-screen fixed top-0 left-0 z-40"
          style={{ fontFamily: '"DM Sans", sans-serif' }}
        >
          <div className="px-0 py-8 border-b border-white/80 flex flex-col items-center">
            <img
              src="/assets/images/floridalogo.png"
              className="h-24"
            />
          </div>
          <nav className="px-3 py-4 flex flex-col gap-4">
            <NavItem icon="home" label="Dashboard" path="/dashboard" />
            <NavItem icon="consumermanagement" label="Consumer Management" path="/consumer-management" />
            <NavItem icon="agentmanagement" label="Agent Management" path="/agent-management" />
            <NavItem icon="leadtracking" label="Lead Tracking" path="/lead-tracking" />
            <NavItem icon="contentmanagement" label="Content Management" path="/content-management" />
            <NavItem icon="countymanagement" label="County Management" path="/county-management" />
            <NavItem icon="settings" label="Settings" path="/settings" />
          </nav>

          <div className="mt-auto p-4 border-t border-white/10">
          </div>
        </aside>
      )}

      {/* MAIN CONTENT AREA */}
      <div
        className={`flex flex-col flex-1 transition-all ${sidebarOpen ? "lg:ml-64" : "ml-0"
          }`}
      >
        <header className="sticky top-0 bg-white flex items-center justify-between px-4 lg:px-6 h-14 shadow-sm z-30">
          <div className="flex items-center flex-1">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-lg hover:bg-gray-100"
            >
              <Menu size={20} />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <ProfileDropdown user={user} onProfileClick={() => setActiveProfile(true)} />
          </div>
        </header>

        <main className="p-6 overflow-y-auto flex-1">
          {/* Outlet Renders the Child Route (DashboardHome, ConsumerManagement, etc.) */}
          <Outlet />

          {/* PROFILE MODAL (OVERLAY) */}
          {activeProfile && (
            <MyProfile
              onClose={() => setActiveProfile(false)}
              onUpdate={(updatedUser) => setUser(updatedUser)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
