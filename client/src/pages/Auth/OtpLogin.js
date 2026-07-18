import React, { useState } from "react";
import Layout from "../../components/Layout/Layout";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import "../../styles/AuthStyles.css";
import { useAuth } from "../../context/auth";

const OtpLogin = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [canResend, setCanResend] = useState(true);
  const [auth, setAuth] = useAuth();
  const navigate = useNavigate();

  // Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      setLoading(false);
      return;
    }
    
    try {
      const res = await axios.post("http://localhost:8080/api/v1/otp-login/send", {
        email,
      });
      
      if (res.data.success) {
        toast.success(res.data.message);
        setShowOtpInput(true);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.log("Send OTP error:", error);
      if (error.response) {
        console.log("Error response data:", error.response.data);
        console.log("Error status:", error.response.status);
        const errorMessage = error.response.data.message || "Failed to send OTP";
        toast.error(errorMessage);
        
        // If OTP already sent, show OTP input anyway
        if (errorMessage.includes("already sent") || errorMessage.includes("OTP already sent")) {
          console.log("OTP already sent detected - showing input field");
          setShowOtpInput(true);
          setCanResend(false);
          // Allow resend after 2 minutes
          setTimeout(() => setCanResend(true), 120000);
          toast.success("OTP was already sent. Please check your email (including spam folder).");
        }
      } else {
        console.log("Network error:", error.message);
        toast.error("Network error. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await axios.post("http://localhost:8080/api/v1/otp-login/verify", {
        email,
        otp,
      });
      
      if (res.data.success) {
        toast.success(res.data.message);
        setAuth({
          ...auth,
          user: res.data.user,
          token: res.data.token,
        });
        localStorage.setItem("auth", JSON.stringify(res.data));
        navigate("/");
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.log("Verify OTP error:", error);
      if (error.response) {
        toast.error(error.response.data.message || "Invalid OTP");
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setEmail("");
    setOtp("");
    setShowOtpInput(false);
    setCanResend(true);
  };

  return (
    <Layout title="OTP Login - ArovaStore">
      <div className="form-container" style={{ minHeight: "90vh" }}>
        <form onSubmit={showOtpInput ? handleVerifyOtp : handleSendOtp}>
          <h4 className="title">
            {showOtpInput ? "VERIFY OTP" : "OTP LOGIN"}
          </h4>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control"
              placeholder="Enter Your Email"
              required
              disabled={showOtpInput}
            />
          </div>

          {showOtpInput && (
            <div className="mb-3">
              <label className="form-label">Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="form-control"
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                required
              />
              <div className="mt-2">
                <small className="text-muted">
                  Check your email for the OTP (valid for 30 minutes)
                </small>
              </div>
              <div className="mt-1">
                <small className="text-info">
                  📧 Don't see the email? Check your spam/promotions folder
                </small>
              </div>
            </div>
          )}

          <div className="mb-3 d-flex gap-2">
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading}
            >
              {loading ? "Processing..." : showOtpInput ? "Verify OTP" : "Send OTP"}
            </button>
            
            {showOtpInput && (
              <>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={handleReset}
                >
                  Reset
                </button>
                
                <button 
                  type="button" 
                  className="btn btn-outline-primary" 
                  onClick={handleSendOtp}
                  disabled={loading || !canResend}
                >
                  {loading ? "Sending..." : "Resend OTP"}
                </button>
              </>
            )}
          </div>

          {showOtpInput && !canResend && (
            <div className="mb-3">
              <small className="text-muted">
                Please wait 2 minutes before requesting a new OTP
              </small>
            </div>
          )}

          <div className="mt-3">
            <small className="text-muted">
              Don't have an account? OTP will create one automatically.
            </small>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default OtpLogin;
