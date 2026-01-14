import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";

// Auth
import LoginPanel from "./components/Auth/LoginPanel.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";
import ForgotPassword from "./components/Auth/ForgotPassword.jsx";
import VerifyOtp from "./components/Auth/VerifyOtp.jsx";

// Admin Panel Layout & Sections
import AdminDashboard from "./components/AdminDashboard.jsx"; // Layout
import DashboardHome from "./components/DashboardHome.jsx";
import ConsumerManagement from "./components/ConsumerManagement.jsx";
import AgentSection from "./components/AgentSection.jsx";
import LeadTracking from "./components/LeadTracking.jsx";
import ContentManagementLegal from "./components/ContentManagementLegal.jsx";
import CountyManagement from "./components/CountyManagement.jsx";
import Settings from "./components/Settings.jsx";
// import FinancialOperations from "./components/FinancialOperations.jsx";
// import SubscriptionManagement from "./components/SubscriptionManagement.jsx";

// Agent Panel
import AgentLogin from "./components/AgentPanel/Login.jsx";
import AgentDashboard from "./components/AgentPanel/Dashboard.jsx";
import AgentProfile from "./components/profile.jsx";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <Routes>

      {/* MAIN LOGIN */}
      <Route path="/" element={<LoginPanel />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<VerifyOtp />} />

      {/* ADMIN PANEL - Shared Layout with Top-Level Routes */}
      <Route
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardHome />} />
        <Route path="/consumer-management" element={<ConsumerManagement />} />
        <Route path="/agent-management" element={<AgentSection />} />
        <Route path="/lead-tracking" element={<LeadTracking />} />
        <Route path="/content-management" element={<ContentManagementLegal />} />
        <Route path="/county-management" element={<CountyManagement />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* AGENT PANEL */}
      <Route path="/agent/login" element={<AgentLogin />} />
      <Route
        path="/agent/dashboard"
        element={
          <ProtectedRoute>
            <AgentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent/profile"
        element={
          <ProtectedRoute>
            <AgentProfile />
          </ProtectedRoute>
        }
      />

    </Routes>
  </BrowserRouter>
);
