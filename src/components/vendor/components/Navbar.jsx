import React from 'react';
import { Mountain, Menu } from 'lucide-react';

const Navbar = ({ onPartnerSignupClick,onLogin }) => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/80 border-b border-slate-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-200">
            <Mountain size={24} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            TrekVendor<span className="text-green-600">Pro</span>
          </span> */}
          <img
          // FIX: was loading from external URL https://www.aorbotreks.com/static/images/updated_logo.webp
          // which is unavailable/broken — replaced with local /aorbo-logo.svg from the public folder
          src='/aorbo-logo.svg'
          alt='Aorbo Treks'
          className='w-auto h-10'/>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-600">
          <a  onClick={()=>{
            localStorage.clear();
            sessionStorage.clear();
            onPartnerSignupClick();
          }}  href="#how-it-works" className="hover:text-brand-600 transition-colors">
            How it Works
          </a>
          {/* <a href="#" className="hover:text-brand-600 transition-colors">
            Success Stories
          </a>
          <a href="#" className="hover:text-brand-600 transition-colors">
            Pricing
          </a>
          <a href="#" onClick={onLogin} className="hover:text-brand-600 transition-colors">
            Login
          </a>
            */}
          {/* <button  onClick={()=>{
            localStorage.clear();
            sessionStorage.clear();
            onPartnerSignupClick();
          }} className="bg-slate-900 text-white px-5 py-2.5 rounded-full hover:bg-slate-800 transition-all font-semibold text-sm">
            Partner Signup
          </button> */}
        </nav>

        <button className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-md">
          <Menu size={24} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
