import React, { useState } from "react";
import { X, CheckCircle, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { sendAdminOTP } from "../../services/adminapi";
import PremiumModal from "../common/PremiumModal";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ email: "" });
  const [apiError, setApiError] = useState("");

  // Custom Modal State
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info",
    title: "",
    message: "",
    onConfirm: null
  });

  const showAlert = (title, message, type = "info", onConfirm = null) => {
    setModalConfig({
      show: true,
      title,
      message,
      type,
      onConfirm
    });
  };

  // ✅ SAME validation as Login
  const validateForm = () => {
    let valid = true;
    const newErrors = { email: "" };

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      newErrors.email = "Email is required";
      valid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = "Invalid email format";
      valid = false;
    } else if (email.length > 50) {
      newErrors.email = "Email must be at most 50 characters";
      valid = false;
    }

    setErrors(newErrors);
    setApiError(""); // Clear any previous API errors
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔴 validation check
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await sendAdminOTP(email);

      if (res.data?.isSuccess || res.data?.IsSuccess || res.status === 200) {
        showAlert(
          "OTP Sent!",
          `Successfully sent a 6-digit verification code to ${email}. Please check your inbox.`,
          "success",
          () => navigate("/verify-otp", { state: { email } })
        );
        setEmail("");
      } else {
        const msg = res.data?.message || res.data?.Message || "We couldn't find an account with that email address.";
        setApiError(msg);
        showAlert("Request Failed", msg, "error");
      }
    } catch (err) {
      console.error("OTP catch error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Something went wrong. Please try again.";
      setApiError(errorMessage);

      if (err.response) {
        showAlert("Request Failed", errorMessage, "error");
      } else {
        showAlert("Connection Error", errorMessage, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[18px] shadow-xl p-8 relative">
        {/* Close */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-center text-[22px] font-semibold text-[#2A2A2A] mb-2">
          Forgot Password
        </h2>
        <p className="text-center text-gray-500 text-[14px] mb-8">
          Enter your email and we'll send you a verification code.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#2A2A2A] mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="admin@example.com"
              value={email}
              maxLength={50}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#D0D5DD] rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-[#154270] focus:border-transparent outline-none text-[15px] transition-all"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 font-medium">{errors.email}</p>
            )}
          </div>

          {apiError && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg animate-pulse">
              <div className="flex items-center">
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 font-medium">
                    {apiError}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl text-white text-[16px] font-bold bg-linear-to-r from-[#154270] to-[#59AC78] hover:shadow-lg hover:shadow-[#154270]/20 hover:scale-[1.01] transition-all disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </div>

      <PremiumModal
        show={modalConfig.show}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        onClose={() => setModalConfig({ ...modalConfig, show: false })}
      />
    </div>
  );
}
