import React from 'react';
import { ChevronRight, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import SignupForm from './SignupForm';

const Hero = ({ onSignupSuccess,onPartnerSignupClick }) => {
  return (
    <section className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://picsum.photos/seed/mountains/1920/1080"
          alt="Mountain landscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900/40"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-20">
          {/* Left Column: Marketing Copy */}
          <div className="w-full lg:w-1/2 text-white space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/20 border border-green-400/30 text-green-300 text-sm font-medium backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Join India&apos;s Fastest Growing Trek Network
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              Go Live. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-300 to-green-500">
                Get Visible.
              </span>{' '}
              <br />
              Get Bookings.
            </h1>

            <p className="text-lg md:text-xl text-slate-300 max-w-lg leading-relaxed">
              Transform your local trekking business into a trusted brand. Connect with thousands of adventure
              seekers instantly.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-2">
              <div className="flex items-center gap-3 text-slate-200">
                <div className="bg-green-600/20 p-2 rounded-full backdrop-blur-sm">
                  <ShieldCheck className="text-green-400" size={20} />
                </div>
                <span className="font-medium">Verified Vendor Badge</span>
              </div>
              <div className="flex items-center gap-3 text-slate-200">
                <div className="bg-green-600/20 p-2 rounded-full backdrop-blur-sm">
                  <CheckCircle2 className="text-green-400" size={20} />
                </div>
                <span className="font-medium">Zero Commission Trial</span>
              </div>
            </div>

            <button className="group flex items-center text-green-300 font-medium hover:text-green-200 transition-colors mt-4">
              Learn how TrekVendor Pro works
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Right Column: Signup Form Card */}
          <div className="w-full lg:w-5/12 xl:w-1/3">
            <SignupForm onComplete={onSignupSuccess} onPartnerSignupClick={onPartnerSignupClick} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
