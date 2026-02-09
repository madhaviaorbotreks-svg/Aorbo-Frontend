import React, { useState } from 'react';
import { Smartphone, Eye, EyeOff, ArrowRight, Loader2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'sonner';

// import { apiService } from '../services/api';

const SignupForm = ({ onComplete, onPartnerSignupClick }) => {
  const [step, setStep] = useState('phone');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastOtpTime, setLastOtpTime] = useState(0);
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate()
  const { login } = useAuth();

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (
      // mobile.length < 10 ||
      !email ) {
      toast.error("Please fill all fields (Mobile 10 digits, Email, Password 6+ chars)");
      return;
    }

    const now = Date.now();
    if (now - lastOtpTime < 30000) {
      const remaining = Math.ceil((30000 - (now - lastOtpTime)) / 1000);
      toast.error(`Please wait ${remaining} seconds before requesting another OTP.`);
      return;
    }

    try {
      setIsLoading(true);

      await login(email, password, "vendor");

      const storedUser = localStorage.getItem("aorboUser");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.role === "vendor") {
          if (user.application_status == "REVERIFY" || user.application_status == "KYC_UPDATE_PENDING") {
            navigate("/vendor/profile");
          } else {
            navigate("/vendor");
          }
          //  setLastOtpTime(Date.now());
          //   setStep('otp'); 
        } else {
          toast.error("Access denied. Valid user account required.");
          localStorage.removeItem("aorboUser");
          localStorage.removeItem("aorboToken");
        }
      }

    } catch (error) {
      toast.error(error.message || "Failed to register/send OTP");
    } finally {
      setIsLoading(false);
    }
  };


  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 6) return;

    setIsLoading(true);
    try {
      //   await apiService.verifyOtp(mobile, otp);
      await new Promise(resolve => setTimeout(resolve, 1000));

      setStep('success');
      // Trigger parent callback
      if (onComplete) {
        onComplete(mobile);
        localStorage.setItem("tempToken", "static-temp-token-12345");
        localStorage.setItem("verifiedPhone", mobile);
        localStorage.setItem("verifiedEmail", email)

      }
    } catch (error) {
      alert("Invalid OTP. Please try '123456' for demo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 border-t-4 border-green-500">
      {step === 'success' ? (
        <div className="text-center py-8 animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check size={32} strokeWidth={3} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Verified!</h3>
          <p className="text-slate-600 mb-6">Redirecting you to complete your profile...</p>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 animate-[progress_2s_ease-in-out_infinite]"></div>
          </div>
          <style>{`
            @keyframes progress {
              0% { width: 0%; }
              100% { width: 100%; }
            }
          `}</style>
        </div>
      ) : (
        <>
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900">
              {step === 'phone' ? 'Start Your Journey' : 'Verify Your Number'}
            </h3>
            <p className="text-slate-500 text-sm mt-1">
              {step === 'phone'
                ? 'Join 300+ top-rated operators today.'
                : `Enter the 6-digit OTP sent to +91 ${mobile}`}
            </p>
          </div>

          <form onSubmit={step === 'phone' ? handleSendOtp : handleVerifyOtp} className="space-y-4">

            {step === 'phone' && (
              <>
                {/* Same step='phone' mein Mobile + Email + Password SAB fields */}

                <div className="space-y-4">
                  {/* Mobile Number */}
                  {/* 
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <div className="absolute left-0 top-0 h-full w-12 flex items-center justify-center text-slate-400 bg-slate-50 border-r border-slate-200 rounded-l-lg">
                        <Smartphone size={18} />
                      </div>
                      <input
                        type="tel"
                        placeholder="98765 43210"
                        className="w-full pl-14 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                        value={mobile}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          if (val.length <= 10) setMobile(val);
                        }}
                        required
                      />
                    </div>
                  </div>
                  */}

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      placeholder="john@example.com"
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  {/* Password */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        className="w-full pr-12 px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                </div>

              </>
            )}

            {step === 'otp' && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">One Time Password</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="000000"
                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 text-center tracking-[0.5em] text-lg"
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 6) setOtp(val);
                    }}
                    autoFocus
                    required
                  />
                </div>
                <div className="text-right">
                  <button type="button" onClick={() => setStep('phone')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Change Number?</button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading || (step === 'otp' && otp.length < 6)}
              className="w-full py-3.5 bg-green-600 hover:bg-brand-700 active:bg-green-800 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-brand-200 flex items-center justify-center transition-all transform hover:-translate-y-0.5"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <>
                  {step === 'phone' ? 'Login' : 'Verify & Continue'}
                  {!isLoading && <ArrowRight size={18} className="ml-2" />}
                </>
              )}
            </button>
            <p className="text-sm text-center text-slate-500">
              Don't have an account?
              <button
                type="button"
                onClick={onPartnerSignupClick}
                className="ml-1 text-green-600 hover:text-green-700 font-semibold"
              >
                Register here
              </button>
            </p>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              By continuing, you agree to our <a href="#" className="underline hover:text-slate-600">Terms of Service</a> & <a href="#" className="underline hover:text-slate-600">Privacy Policy</a>.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default SignupForm;
