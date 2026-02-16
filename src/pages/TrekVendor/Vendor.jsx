import React, { useEffect, useState } from 'react';
import Navbar from '../../components/vendor/components/Navbar';
import Footer from '../../components/vendor/components/Footer';
import Hero from '../../components/vendor/components/Hero';
import Stats from '../../components/vendor/components/Stats';
import HowItWorks from '../../components/vendor/components/HowItWorks';
import PromiseCard from '../../components/vendor/components/PromiseCard';
import OnboardingWizard from '../../components/vendor/components/OnboardingWizard';
import { useLocation } from 'react-router-dom';


const Vendor = () => {
  const [view, setView] = useState(() => {
    const onboardingFormData = localStorage.getItem("onboarding_form_data");
    const onboardingStep = localStorage.getItem("onboarding_current_step");
    if (onboardingFormData || onboardingStep) {
      return "onboarding";
    }
    if (localStorage.getItem("vendor_onboarding") === "true") {
      return "onboarding";
    }
    return "landing";
  });
  const [mobileNumber, setMobileNumber] = useState(() => {
    return localStorage.getItem("verifiedPhone") || "";
  });
  const location = useLocation();
  useEffect(() => {
    if (location.state?.isRegister) {
      setView('onboarding');
      localStorage.setItem("vendor_view", "onboarding");
    }
  }, [location.state?.isRegister]);

  useEffect(() => {
    if (view !== "onboarding") return;
    localStorage.setItem("vendor_view", "onboarding");
    window.history.pushState({ onboarding: true }, "");
    const handlePopState = (e) => {
      if (e.state?.onboarding) {
        window.history.pushState({ onboarding: true }, "");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [view]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (view === 'onboarding') {
        localStorage.setItem("vendor_view", "onboarding");
        localStorage.setItem("vendor_onboarding", "true");
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [view]);

  const handleSignupSuccess = (mobile) => {
    setMobileNumber(mobile);
    localStorage.setItem("verifiedPhone", mobile);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setView('onboarding');
      localStorage.setItem("vendor_view", "onboarding");
      localStorage.setItem("vendor_onboarding", "true");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar 
        onPartnerSignupClick={() => {
          setView('landing');
          localStorage.setItem("vendor_view", "landing");
          localStorage.removeItem("vendor_onboarding");
        }} 
        onLogin={() => {
          setView('landing');
          localStorage.setItem("vendor_view", "landing");
          localStorage.removeItem("vendor_onboarding");
        }} 
      />
      
      <main className="flex-grow">
        {view === 'landing' ? (
          <>
            {/* Hero Section containing the Main Marketing Copy and Signup Form */}
            <Hero 
              onSignupSuccess={handleSignupSuccess}
              onPartnerSignupClick={() => {
                 setView('onboarding'); 
                 localStorage.setItem("vendor_view", "onboarding"); 
                 localStorage.setItem("vendor_onboarding", "true"); 
                 }
              }/>

            {/* Statistics Section */}
            <Stats />

            {/* How It Works Section */}
            <section id="how-it-works">
              <HowItWorks />
            </section>

            {/* Instant Visibility Promise Section */}
            <section className="py-16 md:py-24 bg-white relative overflow-hidden">
              <div className="container mx-auto px-4 md:px-6 relative z-10">
                <div className="max-w-4xl mx-auto text-center mb-12">
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
                    Our Promise to You
                  </h2>
                  <p className="text-lg text-slate-600">
                    We know speed matters. That&apos;s why we&apos;ve streamlined our
                    verification process.
                  </p>
                </div>
                <div className="flex justify-center">
                  <PromiseCard />
                </div>
              </div>

              {/* Decorative background elements */}
              <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-5">
                <div className="absolute top-10 left-10 w-64 h-64 bg-brand-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500 rounded-full blur-3xl"></div>
              </div>
            </section>
          </>
        ) : (
          /* Onboarding View */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-slate-900 text-white py-12 text-center">
              <h1 className="text-3xl font-bold mb-2">Complete Your Partner Profile</h1>
              <p className="text-slate-400">
                Finish setting up your account to start receiving bookings.
              </p>
            </div>
            <OnboardingWizard mobileNumber={mobileNumber} setMobileNumber={setMobileNumber} />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Vendor;
