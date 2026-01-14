import React, { useState, useEffect } from "react";
import { Eye, EyeOff, X, CheckCircle, AlertCircle } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { resetAdminPassword } from "../../services/adminapi";
import PremiumModal from "../common/PremiumModal";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [errors, setErrors] = useState({
    otp: "",
    password: "",
  });

  // Modal state
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info",
    title: "",
    message: "",
    onConfirm: null,
  });

  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      showAlert(
        "Session Expired",
        "Your email session has expired. Please try again.",
        "error",
        () => navigate("/forgot-password")
      );
    }
  }, [email, navigate]);

  const showAlert = (title, message, type = "info", onConfirm = null) => {
    setModalConfig({
      show: true,
      title,
      message,
      type,
      onConfirm
    });
  };

  // OTP input handlers
  const handleOtpChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const data = e.clipboardData.getData("text").trim();
    if (!/^\d+$/.test(data)) return;

    const pastedDigits = data.slice(0, 6).split("");
    const newOtp = [...otp];
    pastedDigits.forEach((digit, i) => {
      newOtp[i] = digit;
    });
    setOtp(newOtp);

    // Focus the next logical input
    const focusIndex = pastedDigits.length >= 6 ? 5 : pastedDigits.length;
    document.getElementById(`otp-${focusIndex}`)?.focus();
  };

  // Validation
  const validateForm = () => {
    let valid = true;
    const newErrors = { otp: "", password: "" };

    const otpCode = otp.join("");

    if (!otpCode) {
      newErrors.otp = "OTP is required";
      valid = false;
    } else if (!/^\d{6}$/.test(otpCode)) {
      newErrors.otp = "OTP must be a 6-digit number";
      valid = false;
    }

    if (!password) {
      newErrors.password = "Password is required";
      valid = false;
    } else if (password.length < 4) {
      newErrors.password = "Password must be at least 4 characters";
      valid = false;
    } else if (password.length > 15) {
      newErrors.password = "Password must be at most 15 characters";
      valid = false;
    }

    setErrors(newErrors);
    setApiError(""); // Clear any previous API errors
    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const otpCode = otp.join("");

    setLoading(true);
    try {
      const res = await resetAdminPassword(email, otpCode, password);

      if (res.data?.isSuccess || res.data?.IsSuccess) {
        showAlert(
          "Success!",
          "Your password has been reset successfully.",
          "success",
          () => navigate("/")
        );
      } else {
        const msg = res.data?.message || res.data?.Message || "Invalid or expired OTP.";
        setApiError(msg);
        showAlert("Reset Failed", msg, "error");
      }
    } catch (err) {
      console.error("Verify OTP catch error:", err);
      const errorMessage = err.response?.data?.message || err.message || "Something went wrong. Please try again.";
      setApiError(errorMessage);

      if (err.response) {
        showAlert("Reset Failed", errorMessage, "error");
      } else {
        showAlert("Connection Error", errorMessage, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white w-full max-w-lg rounded-[18px] shadow-xl p-8 relative">
        {/* Close */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X size={20} />
        </button>

        <h2 className="text-center text-[22px] font-semibold text-[#2A2A2A] mb-2">
          Verify OTP
        </h2>
        <p className="text-center text-gray-500 text-[14px] mb-6">
          Enter the 6-digit code sent to {email}
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* OTP */}
          <div className="flex justify-center gap-2 sm:gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                id={`otp-${index}`}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleOtpChange(e.target.value, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={handlePaste}
                className="w-12 h-14 text-center text-[20px] font-bold border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#154270] focus:border-transparent outline-none transition-all shadow-sm"
              />
            ))}
          </div>
          {errors.otp && (
            <p className="text-center text-sm text-red-600 font-medium">{errors.otp}</p>
          )}

          {/* Password */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="New Password"
              value={password}
              maxLength={15}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#D0D5DD] rounded-xl px-4 py-3.5 pr-12 focus:ring-2 focus:ring-[#154270] focus:border-transparent outline-none text-[15px] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-red-600 font-medium">{errors.password}</p>
          )}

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
            className="w-full py-4 rounded-xl text-white text-[16px] font-bold bg-gradient-to-r from-[#154270] to-[#59AC78] hover:shadow-lg hover:shadow-[#154270]/20 hover:scale-[1.01] transition-all disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Reset Password"}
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
