import React, { useState, useEffect } from 'react';
import { Smartphone, ArrowRight, Loader2, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'sonner';
import { apiVendor } from "@/lib/api";

const SignupForm = ({ onComplete, onPartnerSignupClick }) => {
  const [step, setStep] = useState('phone');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastOtpTime, setLastOtpTime] = useState(0);
  const [mobile, setMobile] = useState('');
  const [userStatus, setUserStatus] = useState(null); // 'registered' or 'new'
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();
  const [resendTimer, setResendTimer] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0 && step === 'otp') {
      setCanResend(true);
    }
  }, [resendTimer, step]);

  // Restore OTP session on mount
  useEffect(() => {
    const savedFlow = sessionStorage.getItem("otp_flow");
    if (savedFlow) {
      const { mobile: savedMobile, step: savedStep } = JSON.parse(savedFlow);
      if (savedMobile && savedStep === "otp") {
        setMobile(savedMobile);
        setStep("otp");
        setResendTimer(60); // optional restart timer
        setCanResend(false);
      }
    }
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (mobile.length < 10) {
      toast.error("Please enter valid 10 digit mobile number");
      return;
    }
    try {
      setIsLoading(true);
      const response = await apiVendor.sendOtp(mobile);
      if (response.status === false) {
        if (response.message?.toLowerCase().includes('not registered')) {
          toast.info("Mobile number not registered. OTP sent for verification.");
          setUserStatus('new');
        } else {
          throw new Error(response.message || "Failed to send OTP");
        }
      } else {
        setUserStatus('registered');
        toast.success("OTP sent successfully!");
        toast.info(`Test OTP: ${response.otp_code}`);
      }
      setStep('otp');
      sessionStorage.setItem("otp_flow", JSON.stringify({mobile, step: "otp"}));
      setResendTimer(60);
      setCanResend(false);
    } catch (error) {
      // Handle network errors or API errors
      if (error.response?.data?.status === false && 
          error.response?.data?.message?.toLowerCase().includes('not registered')) {
        toast.info("Mobile number not registered. OTP sent for verification.");
        setUserStatus('new');
        setStep('otp');
        setResendTimer(60);
        setCanResend(false);
      } else {
        toast.error(error.message || "Failed to send OTP");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || resendTimer > 0) return;
    try {
      setIsLoading(true);
      const response = await apiVendor.sendOtp(mobile);
      if (response.status === false) {
        if (response.message?.toLowerCase().includes('not registered')) {
          toast.info("OTP resent successfully!");
          setUserStatus('new');
        } else {
          throw new Error(response.message || "Failed to resend OTP");
        }
      } else {
        toast.success("OTP resent successfully!");
        toast.info(`Test OTP: ${response.otp_code}`);
      }
      setOtp('');
      setRetryCount(0); // Reset retry count on resend
      setResendTimer(60);
      setCanResend(false);
    } catch (error) {
      toast.error(error.message || "Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter 6-digit OTP");
      return;
    }
    setIsLoading(true);
    try {
      const result = await verifyOtp(mobile, otp, "vendor");
      if (result?.flow === "LOGIN") {
        toast.success("Login successful!");
        const { user } = result;
        sessionStorage.removeItem("otp_flow");
        user?.application_status === "APPROVED" ? navigate("/vendor") : navigate("/vendor/profile");
        onComplete?.(mobile);
        return;
      }
      if (result?.flow === "ONBOARD") {
        toast.success("OTP verified! Please complete registration.");
        sessionStorage.removeItem("otp_flow");
        handleDirectRegistration();
        return;
      }
    } catch (error) {
      const newRetryCount = retryCount + 1;
      setRetryCount(newRetryCount);
      if (newRetryCount >= 3) {
        sessionStorage.removeItem("otp_flow");
        toast.error("Too many invalid attempts. Please request a new OTP.");
        setStep('phone');
        setOtp('');
        setRetryCount(0);
      } else {
        toast.error(`Invalid OTP. ${3 - newRetryCount} attempts remaining.`);
        setOtp("");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectRegistration = () => {
    localStorage.setItem("mobileForRegistration", mobile);
    localStorage.setItem("vendor_onboarding", "true");
    onPartnerSignupClick(mobile);
  };
  const handleChangeNumber = () => {
    setStep('phone');
    setOtp('');
    setUserStatus(null);
    setResendTimer(0);
    setCanResend(false);
    setRetryCount(0);
    sessionStorage.removeItem("otp_flow");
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
            {step === 'otp' && userStatus === 'new' && (
              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded">
               New user detected. After OTP verification, you'll complete registration.
              </div>
            )}
          </div>

          <form onSubmit={step === 'phone' ? handleSendOtp : handleVerifyOtp} className="space-y-4">
            {step === 'phone' && (
              <div className="space-y-4">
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
                  <p className="text-xs text-slate-500 ml-1">
                    Enter your 10-digit mobile number
                  </p>
                </div>
              </div>
            )}

            {step === 'otp' && (
              <div className="space-y-3">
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
                  <div className="flex justify-between items-center mt-2">
                    <p className="text-xs text-slate-500">
                      Enter the 6-digit OTP
                    </p>
                    <button 
                      type="button" 
                      onClick={handleChangeNumber}
                      className="text-xs text-brand-600 hover:text-brand-700 font-medium"
                    >
                      Change Number
                    </button>
                  </div>
                </div>

                {/* Resend OTP Section */}
                <div className="flex justify-center items-center py-2">
                  {canResend && resendTimer === 0 ? (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isLoading}
                      className="text-sm text-green-600 hover:text-green-700 font-semibold underline disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  ) : (
                    <p className="text-sm text-slate-500">
                      Resend OTP in <span className="font-bold text-slate-700">{resendTimer}s</span>
                    </p>
                  )}
                </div>

                {userStatus === 'new' && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-700 text-xs rounded flex items-start gap-2">
                    <span className="text-base">🔄</span><span>You'll be redirected to complete registration after OTP verification.</span>
                  </div>
                )}
              </div>
            )}

            {step === 'phone' ? (
              <button
                type="submit"
                disabled={isLoading || mobile.length < 10}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-green-200 flex items-center justify-center transition-all transform hover:-translate-y-0.5"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    Send OTP
                    {!isLoading && <ArrowRight size={18} className="ml-2" />}
                  </>
                )}
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading || otp.length < 6}
                className="w-full py-3.5 bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:opacity-70 disabled:cursor-not-allowed text-white rounded-lg font-bold shadow-lg shadow-green-200 flex items-center justify-center transition-all transform hover:-translate-y-0.5"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    Verify OTP
                    {!isLoading && <ArrowRight size={18} className="ml-2" />}
                  </>
                )}
              </button>
            )}
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              By continuing, you agree to our{' '}<a href="#" className="underline hover:text-slate-600">Terms of Service</a>{' '}&{' '}
              <a href="#" className="underline hover:text-slate-600">Privacy Policy</a>.
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default SignupForm;
