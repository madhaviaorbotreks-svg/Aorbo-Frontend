import React, { useState, useEffect } from 'react';
import { Smartphone, ArrowRight, Loader2, Check, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'sonner';
import { apiVendor } from "@/lib/api";

const SignupForm = ({ onComplete, onPartnerSignupClick }) => {
  const [step, setStep] = useState('phone');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mobile, setMobile] = useState('');
  const [sentToMobile, setSentToMobile] = useState(''); // Store the number OTP was sent to
  const [userStatus, setUserStatus] = useState(null); // 'registered' or 'new'
  const navigate = useNavigate();
  const { verifyOtp } = useAuth();
  const [resendTimer, setResendTimer] = useState(0);
  const [restrict, setRestrict] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [resendAttempts, setResendAttempts] = useState(0);
  const [isNumberRestricted, setIsNumberRestricted] = useState(false);

  // Resend timer intervals: 1 minute, 5 minutes, 1 hour, 1 day
  const RESEND_INTERVALS = [60, 300, 3600, 86400]; // in seconds

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resendTimer === 0) {
      // FIX: Clear restrict state when timer hits 0 so user can try again
      setRestrict(false);
      if (step === 'otp' && resendAttempts < 4) {
        setCanResend(true);
      }
    }
  }, [resendTimer, step, resendAttempts]);

  // Restore OTP session on mount
  useEffect(() => {
    const savedFlow = sessionStorage.getItem("otp_flow");
    if (savedFlow) {
      const { mobile: savedMobile, step: savedStep, resendAttempts: savedAttempts } = JSON.parse(savedFlow);
      if (savedMobile && savedStep === "otp") {
        setMobile(savedMobile);
        setSentToMobile(savedMobile); // Set the number OTP was sent to
        setStep("otp");
        setResendAttempts(savedAttempts || 0);
        
        // Check if number is restricted
        if (savedAttempts >= 4) {
          setIsNumberRestricted(true);
          toast.error("This number has exceeded maximum resend attempts. Please try again after 24 hours.");
        } else if (savedAttempts > 0) {
          const nextInterval = RESEND_INTERVALS[savedAttempts];
          setResendTimer(nextInterval);
          setCanResend(false);
        } else {
          setResendTimer(60);
          setCanResend(false);
        }
      }
    }
  }, []);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    
    // Validate mobile number
    if (mobile.length < 10) {
      toast.error("Please enter valid 10 digit mobile number");
      return;
    }

    if (!/^[9876]/.test(mobile)) {
      toast.error("Mobile number must start with 9, 8, 7, or 6");
      return;
    }

    try {
      setIsLoading(true);
      const response = await apiVendor.sendOtp(mobile);
      
      if (response.status === false) {
        if (response.message?.toLowerCase().includes('not registered')) {
          toast.info("Mobile number not registered. OTP sent for verification.");
          setUserStatus('new');
        } else if (response.message?.toLowerCase().includes('restricted')) {
          setIsNumberRestricted(true);
          toast.error("This number has been restricted due to multiple failed attempts. Please try again after 24 hours.");
          return;
        } else {
          throw new Error(response.message || "Failed to send OTP");
        }
      } else {
        setUserStatus('registered');
        toast.success("OTP sent successfully!");
        // FIX A: Removed "Test OTP: undefined" toast — backend no longer returns otp_code in response after Bug #3 fix
        // FIX A: Removed otp_code toast — OTP is no longer in API response (Bug #3 fix). Read OTP from backend terminal console during development.
        console.log("[DEV] OTP sent — check your backend terminal console to see the OTP code");
      }
      
      setStep('otp');
      setSentToMobile(mobile); // Store the number OTP was sent to
      setResendAttempts(0);
      sessionStorage.setItem("otp_flow", JSON.stringify({ mobile, step: "otp", resendAttempts: 0 }));
      setResendTimer(60);
      setCanResend(false);
    } catch (error) {
        // FIX: Improved rate limit error handling — show proper message with timer, don't permanently block UI
        const waitSeconds = error?.response?.data?.wait_seconds || error?.response?.data?.wait_seconds || 0;
        if (waitSeconds > 0) {
          const minutes = Math.ceil(waitSeconds / 60);
          const hours = Math.ceil(waitSeconds / 3600);
          let waitMsg = '';
          if (waitSeconds <= 60) waitMsg = `${waitSeconds} seconds`;
          else if (waitSeconds <= 3600) waitMsg = `${minutes} minutes`;
          else waitMsg = `${hours} hour(s)`;
          toast.error(`Too many attempts. Please wait ${waitMsg} before trying again.`);
          setResendTimer(waitSeconds);
          setRestrict(true);
          setCanResend(false);
          // FIX: Do NOT return early — let the timer show but keep the phone step usable
          // The restrict state will clear when timer reaches 0
          return;
        }
      if (error.response?.data?.status === false) {
        const message = error.response?.data?.message || '';
        if (message.toLowerCase().includes('not registered')) {
          toast.info("Mobile number not registered. OTP sent for verification.");
          setUserStatus('new');
          setStep('otp');
          setSentToMobile(mobile);
          setResendAttempts(0);
          setResendTimer(60);
          setCanResend(false);
          sessionStorage.setItem("otp_flow", JSON.stringify({ mobile, step: "otp", resendAttempts: 0 }));
        } else if (message.toLowerCase().includes('restricted')) {
          setIsNumberRestricted(true);
          toast.error("This number has been restricted. Please try again after 24 hours.");
        } else {
          toast.error(message || "Failed to send OTP");
        }
      } else {
        toast.error(error.message || "Failed to send OTP");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    // Check if number has changed
    if (mobile !== sentToMobile) {
      toast.error("Mobile number cannot be changed during OTP verification. Please restart.");
      return;
    }
    // Check if resend is allowed
    if (!canResend || resendTimer > 0 || isNumberRestricted) return;
    // Check if maximum attempts reached
    if (resendAttempts >= 4) {
      setIsNumberRestricted(true);
      toast.error("Maximum resend attempts reached. Please try again after 24 hours.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await apiVendor.resendOtp(mobile);
      if (response.status === false) {
        if (response.message?.toLowerCase().includes('not registered')) {
          toast.info("OTP resent successfully!");
          setUserStatus('new');
        } else if (response.message?.toLowerCase().includes('restricted')) {
          setIsNumberRestricted(true);
          toast.error("This number has been restricted. Please try again after 24 hours.");
          return;
        } else {
          throw new Error(response.message || "Failed to resend OTP");
        }
      } else {
        toast.success("OTP resent successfully!");
        // FIX A: Removed "Test OTP: undefined" toast — backend no longer returns otp_code in response after Bug #3 fix
        // FIX A: Removed otp_code toast — OTP is no longer in API response (Bug #3 fix). Read OTP from backend terminal console during development.
        console.log("[DEV] OTP sent — check your backend terminal console to see the OTP code");
      }
      setOtp('');
      setRetryCount(0);
      const newResendAttempts = resendAttempts + 1;
      setResendAttempts(newResendAttempts);
      const nextInterval = RESEND_INTERVALS[Math.min(newResendAttempts, 3)];
      setResendTimer(nextInterval);
      setCanResend(false);
      sessionStorage.setItem("otp_flow", JSON.stringify({ mobile, step: "otp", resendAttempts: newResendAttempts }));
    } catch (error) {
      toast.error(error.message || "Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (mobile !== sentToMobile) {
      toast.error("Mobile number must remain the same. Number changed from +91 " + sentToMobile + " to +91 " + mobile);
      return;
    }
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
        if (user?.application_status === "REVERIFY" || user?.application_status === "REVERIFICATION_PENDING") {
          navigate("/vendor/kyc");
        } else if (user?.application_status === "APPROVED") {
          navigate("/vendor");
        } else {
          navigate("/vendor/profile");
        }
        onComplete?.(mobile);
        return;
      }
      if (result?.flow === "ONBOARD") {
        toast.success("OTP verified! Please complete registration.");
        sessionStorage.removeItem("otp_flow");
        localStorage.setItem("verifiedPhone", mobile);
        handleDirectRegistration();
        return;
      }
      if (result?.flow === "VENDOR_PENDING") {
        toast.success("OTP verified! Your application is under review.");
        sessionStorage.removeItem("otp_flow");
        localStorage.setItem("verifiedPhone", mobile);
        localStorage.setItem("flow","submitted");
        handleDirectRegistration();
        return;
      }
      // BUG #20 FIX: Show clear message when user has no vendor account
      if (result?.flow === "USER_ONLY") {
        toast.error("No vendor account found for this number. Please register first.");
        return;
      }
      // Handle REVERIFICATION_PENDING — vendor needs to update their KYC information
      if (result?.flow === "REVERIFICATION_PENDING") {
        toast.warning(result.message || "Please update your KYC information to continue.");
        localStorage.setItem("flow", "reverification");
        localStorage.setItem("verifiedPhone", mobile);
        handleDirectRegistration();
        return;
      }
      // BUG #22 FIX: Handle VENDOR_REJECTED — store status_reason so OnboardingWizard can display it
      if (result?.flow === "VENDOR_REJECTED") {
        if (result.status_reason) {
          localStorage.setItem("vendor_rejection_reason", result.status_reason);
        }
        localStorage.setItem("flow", "rejected");
        localStorage.setItem("verifiedPhone", mobile);
        toast.error(result.message || "Your vendor application has been rejected.");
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
        setMobile('');
        setSentToMobile('');
        setOtp('');
        setRetryCount(0);
        setResendAttempts(0);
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
    setMobile('');
    setSentToMobile('');
    setOtp('');
    setUserStatus(null);
    setResendTimer(0);
    setCanResend(false);
    setRetryCount(0);
    setResendAttempts(0);
    setIsNumberRestricted(false);
    // FIX: Clear sessionStorage and restriction state when user changes number
    sessionStorage.removeItem("otp_flow");
    setRestrict(false);
    setIsNumberRestricted(false);
    setResendTimer(0);
    setCanResend(true);
  };

  const formatTimerDisplay = (seconds) => {
    if (seconds <= 60) {
      return `${seconds} second`;
    } else if (seconds <= 3600) {
      const minutes = Math.ceil(seconds / 60);
      return `${minutes} minute`;
    } else if (seconds <= 86400) {
      const hours = Math.ceil(seconds / 3600);
      return `${hours} hour`;
    } else {
      const days = Math.ceil(seconds / 86400);
      return `${days} day`;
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
            <div className="h-full bg-green-600 animate-[progress_2s_ease-in-out_infinite]"></div>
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
                : `Enter the 6-digit OTP sent to +91 ${sentToMobile}`}
            </p>
            {step === 'otp' && userStatus === 'new' && (
              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded flex items-start gap-2">
                <span className="text-base">ℹ️</span>
                <span>New user detected. After OTP verification, you'll complete registration.</span>
              </div>
            )}
          </div>

          {isNumberRestricted && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-900">Number Restricted</p>
                <p className="text-xs text-red-700 mt-1">
                  This number has exceeded the maximum resend attempts. Please try again after 24 hours.
                </p>
              </div>
            </div>
          )}

          {step === 'otp' && mobile !== sentToMobile && (
            <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
              <AlertCircle size={20} className="text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-orange-900">Number Mismatch</p>
                <p className="text-xs text-orange-700 mt-1">
                  You cannot change the mobile number during OTP verification. Please use the same number (+91 {sentToMobile}).
                </p>
                <button
                  type="button"
                  onClick={handleChangeNumber}
                  className="text-xs text-orange-600 font-semibold underline mt-2 hover:text-orange-700"
                >
                  Start Over
                </button>
              </div>
            </div>
          )}

          <form onSubmit={step === 'phone' ? handleSendOtp : handleVerifyOtp} className="space-y-4">
            {step === 'phone' && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <div className="absolute left-0 top-0 h-full w-12 flex items-center justify-center text-slate-400 bg-slate-50 border-r border-slate-200 rounded-l-lg">
                      +91
                    </div>
                    <input
                      type="tel"
                      placeholder="98765 43210"
                      className="w-full pl-14 pr-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400"
                      value={mobile}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, '');
                        if (val === '') {
                          setMobile('');
                          return;
                        }
                        if (val.length === 1 && !/^[9876]$/.test(val)) {
                          return;
                        }
                        if (/^[9876]/.test(val) && val.length <= 10) {
                          setMobile(val);
                        }
                      }}
                      disabled={isNumberRestricted}
                      required
                    />
                  </div>
                  <p className="text-xs text-slate-500 ml-1">
                    Enter your 10-digit mobile number starting with 9, 8, 7, or 6
                  </p>
                </div>
              </div>
            )}

            {step === 'otp' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">
                    One Time Password
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="000000"
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all font-medium text-slate-900 text-center tracking-[0.5em] text-lg"
                      value={otp}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 6) setOtp(val);
                      }}
                      disabled={isNumberRestricted || mobile !== sentToMobile}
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
                      className="text-xs text-green-600 hover:text-green-700 font-medium disabled:opacity-50"
                      disabled={isNumberRestricted}
                    >
                      Change Number
                    </button>
                  </div>
                </div>

                {/* Resend OTP Section */}
                <div className="flex flex-col items-center gap-3 py-2">
                  {canResend && resendTimer === 0 && resendAttempts < 4 ? (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isLoading || mobile !== sentToMobile}
                        className="text-sm text-green-600 hover:text-green-700 font-semibold underline disabled:opacity-50 transition-colors"
                      >
                        Resend OTP
                      </button>
                      <p className="text-xs text-slate-400 mt-1">
                        Attempt {resendAttempts + 1} of 4
                      </p>
                    </div>
                  ) : resendAttempts < 4 ? (
                    <div className="text-center">
                      <p className="text-sm text-slate-600 font-medium">
                        Resend OTP in <span className="font-bold text-slate-900">{formatTimerDisplay(resendTimer)}</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Attempt {resendAttempts + 1} of 4
                      </p>
                    </div>
                  ) : (
                    <div className="text-center w-full">
                      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm font-semibold text-red-900">Maximum attempts reached</p>
                        <p className="text-xs text-red-700 mt-1">
                          Please try again after 24 hours
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {userStatus === 'new' && !isNumberRestricted && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-700 text-xs rounded flex items-start gap-2">
                    <span className="text-base">🔄</span><span>You'll be redirected to complete registration after OTP verification.</span>
                  </div>
                )}
              </div>
            )}

            {restrict ? (
              <span className="block text-center text-red-600 font-semibold animate-pulse">
                Please try after {formatTimerDisplay(resendTimer)}
              </span>
            ): ""}
            {!isNumberRestricted && mobile === sentToMobile && step === 'otp' ? (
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
            ) : !isNumberRestricted && step === 'phone' ? (
              <button
                type="submit"
                disabled={isLoading || mobile.length < 10 || !/^[9876]/.test(mobile)}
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
            ) : null}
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
