import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { adminLogin } from "../../services/adminapi";
import PremiumModal from "../common/PremiumModal";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  // Modal State
  const [modalConfig, setModalConfig] = useState({
    show: false,
    type: "info",
    title: "",
    message: "",
  });

  const showAlert = (title, message, type = "info") => {
    setModalConfig({
      show: true,
      title,
      message,
      type,
    });
  };

  const validateForm = () => {
    let valid = true;
    const newErrors = { email: "", password: "" };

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

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const res = await adminLogin(email, password);
      console.log(res);

      if (res.data?.isSuccess) {
        const { jwt, user } = res.data;

        localStorage.setItem("accessToken", jwt.accessToken);
        localStorage.setItem("user", JSON.stringify(user));

        navigate("/dashboard");
      } else {
        const msg = res.data?.message || "Invalid credentials. Please try again.";
        setApiError(msg);
      }
    } catch (err) {
      console.error(err);
      if (err.response) {
        // The server responded with a status code outside the 2xx range
        const errorMessage = err.response.data?.message || "Invalid credentials. Please try again.";
        setApiError(errorMessage);
      } else {
        // Something else happened (network error, timeout)
        showAlert("Wrong Password", "Please enter correct password", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center lg:justify-end px-4 sm:px-6 lg:px-32 relative overflow-hidden"
      style={{
        backgroundImage: "url('/assets/images/adminbg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: '"DM Sans", sans-serif',
      }}
    >
      {/* Decorative Blur Overlays */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/40 lg:bg-transparent lg:bg-linear-to-l lg:from-black/60 lg:to-transparent z-0" />

      <div
        className="
          w-full
          max-w-[600px]
          bg-white
          rounded-[48px]
          shadow-[0_20px_50px_rgba(0,0,0,0.3)]
          p-10 sm:p-12
          relative
          z-10
          transition-all
          duration-500
          hover:shadow-[0_25px_60px_rgba(0,0,0,0.4)]
        "
      >
        <div className="flex flex-col items-center mb-8">
          <img
            src="/assets/images/floridalogo.png"
            className="h-28 w-28 object-contain mb-2"
          />
          <h1 className="text-[18px] font-bold text-[#154270] tracking-tight">
            Florida Insurance Estimator
          </h1>
        </div>

        <h2 className="text-center text-[28px] font-bold text-[#2A2A2A] mb-2">
          Welcome, Admin!
        </h2>
        <p className="text-center text-gray-500 text-[15px] mb-10 leading-relaxed">
          Manage counties, leads, and subscription <br className="hidden sm:block" /> all in one place!
        </p>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-semibold text-[#2A2A2A] mb-2 px-1">
              Email
            </label>
            <input
              type="email"
              placeholder="admin@example.com"
              required
              value={email}
              maxLength={50}
              onChange={(e) => setEmail(e.target.value)}
              className="
                w-full 
                border-2 border-[#E8ECEF] 
                rounded-2xl
                px-5 py-4
                bg-[#F9FAFB]
                focus:bg-white
                focus:ring-0
                focus:border-[#154270]
                outline-none 
                text-[16px]
                transition-all
                placeholder:text-gray-400
              "
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600 px-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#2A2A2A] mb-2 px-1">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                required
                value={password}
                maxLength={15}
                onChange={(e) => setPassword(e.target.value)}
                className="
                  w-full 
                  border-2 border-[#E8ECEF] 
                  rounded-2xl
                  px-5 py-4 pr-14
                  bg-[#F9FAFB]
                  focus:bg-white
                  focus:ring-0
                  focus:border-[#154270]
                  outline-none 
                  text-[16px]
                  transition-all
                  placeholder:text-gray-400
                "
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#154270] transition-colors"
              >
                {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-sm text-red-600 px-1">{errors.password}</p>
            )}
          </div>

          <div className="text-right mt-1">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-sm font-medium text-[#154270] hover:text-[#59AC78] transition-colors"
            >
              Forgot password?
            </button>
          </div>

          {apiError && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl">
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
            className="
              w-full 
              py-4.5
              rounded-2xl
              text-white 
              text-[18px] 
              font-bold
              bg-gradient-to-r from-[#154270] to-[#59AC78] 
              shadow-[0_10px_25px_rgba(21,66,112,0.3)]
              hover:shadow-[0_12px_30px_rgba(21,66,112,0.4)]
              hover:-translate-y-0.5
              active:translate-y-0
              disabled:opacity-70 disabled:translate-y-0
              transition-all
              duration-300
              flex items-center justify-center
              h-[60px]
            "
          >
            {loading ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Logging in...</span>
              </div>
            ) : (
              "Login"
            )}
          </button>

          <p className="text-center text-gray-400 text-[12px] leading-relaxed mt-6">
            By completing the sign-up process, a user is legally agreeing to the
            <br /> terms and conditions and privacy policy of a service.
          </p>
        </form>
      </div>

      <PremiumModal
        show={modalConfig.show}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onClose={() => setModalConfig({ ...modalConfig, show: false })}
      />
    </div>
  );
}