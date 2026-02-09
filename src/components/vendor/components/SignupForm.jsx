import React, { useState } from 'react';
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

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (mobile.length < 10) {
      toast.error("Please enter valid 10 digit mobile number");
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
      const response = await apiVendor.sendOtp(mobile);
      if (response.status === false) {
        if (response.message?.toLowerCase().includes('not registered')) {
          setUserStatus('new');
          toast.info("Mobile number not registered. Redirecting to registration...");
          localStorage.setItem("mobileForRegistration", mobile);
          if (onPartnerSignupClick) {
            onPartnerSignupClick(mobile); // Pass mobile to registration
          } else {
            navigate("/vendor/register", { 
              state: { mobile, step: 'registration' } 
            });
          }
          return;
        } else {
          throw new Error(response.message || "Failed to send OTP");
        }
      }
      
      // Mobile is registered - OTP sent successfully
      setUserStatus('registered');
      setLastOtpTime(Date.now());
      setStep('otp');
      
      // Show OTP code in development/staging for testing
      const otpCode = response.otp_code || response.data?.otp_code;
      if (otpCode) {
        toast.success(`OTP sent to ${mobile}. OTP: ${otpCode} (for testing)`);
      } else {
        toast.success(`OTP sent to ${mobile}`);
      }
    } catch (error) {
      // Handle network errors or API errors
      if (error.response?.data?.status === false && 
          error.response?.data?.message?.toLowerCase().includes('not registered')) {
        setUserStatus('new');
        toast.info("Mobile number not registered. Redirecting to registration...");
        localStorage.setItem("mobileForRegistration", mobile);
        if (onPartnerSignupClick) {
          onPartnerSignupClick(mobile);
        } else {
          navigate("/vendor/register", { 
            state: { mobile, step: 'registration' } 
          });
        }
      } else {
        toast.error(error.message || "Failed to send OTP");
      }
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
      if (result.success) {
        toast.success("Login successful!");
        const { user } = result;
        if (user.application_status === "REVERIFY" || 
            user.application_status === "KYC_UPDATE_PENDING" ||
            user.kyc_status !== "completed") {
          navigate("/vendor/profile");
        } else if (user.application_status === "APPROVED") {
          navigate("/vendor");
        } else {
          // Pending approval or other status
          navigate("/vendor/pending");
        }
        // Trigger parent callback
        if (onComplete) {
          onComplete(mobile);
        }
      }
    } catch (error) {
      toast.error(error.message || "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectRegistration = () => {
    localStorage.setItem("mobileForRegistration", mobile);
    onPartnerSignupClick(mobile);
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
            {step === 'phone' && userStatus === 'new' && (
              <div className="mt-2 p-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded">
                🔍 Mobile number not found. You'll be redirected to registration.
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
                {/* Alternative registration button */}
                <div className="pt-2">
                  <button
                    type="button"
                    className="w-full py-3 border-2 border-green-600 text-green-600 hover:bg-green-50 rounded-lg font-bold flex items-center justify-center transition-all"
                    onClick={handleDirectRegistration}
                  >
                    New to platform? Register directly
                  </button>
                </div>
              </div>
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
                <div className="flex justify-between items-center">
                  <p className="text-xs text-slate-500">
                    Enter the 6-digit OTP sent to your mobile
                  </p>
                  <button 
                    type="button" 
                    onClick={() => {
                      setStep('phone');
                      setOtp('');
                      setUserStatus(null);
                    }} 
                    className="text-xs text-brand-600 hover:text-brand-700 font-medium"
                  >
                    Change Number
                  </button>
                </div>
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
                    Check & Continue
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
