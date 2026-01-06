import React from 'react';
import { FileText, ShieldCheck, LayoutDashboard, Mountain, IndianRupee, ArrowRight } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      id: 1,
      title: "Apply",
      desc: "Fill form (≤ 5 min)",
      icon: FileText
    },
    {
      id: 2,
      title: "KYC & Vetting",
      desc: "PAN, Aadhar, Business Docs",
      icon: ShieldCheck
    },
    {
      id: 3,
      title: "Activate",
      desc: "Admin approval & dashboard access",
      icon: LayoutDashboard
    },
    {
      id: 4,
      title: "Publish Treks",
      desc: "Upload your trek details",
      icon: Mountain
    },
    {
      id: 5,
      title: "Get Paid",
      desc: "Payouts in 2-3 working days",
      icon: IndianRupee
    }
  ];

  return (
    <section className="py-16 bg-slate-50 relative">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-bold uppercase tracking-wider mb-4">
            Workflow
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            How It Works
          </h2>
          <p className="text-lg text-slate-600">
            From signup to your first booking, we've made the process simple, transparent, and fast.
          </p>
        </div>

        <div className="relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-dashed bg-slate-200 -z-10"></div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {steps.map((step, index) => (
              <div key={step.id} className="relative flex flex-col items-center text-center group">
                <div className="w-24 h-24 bg-white rounded-2xl border-2 border-slate-100 shadow-xl shadow-slate-200/50 flex items-center justify-center mb-6 group-hover:border-green-500 group-hover:scale-110 transition-all duration-300 relative z-10">
                  <step.icon className="w-10 h-10 text-green-600" strokeWidth={1.5} />
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center font-bold text-sm border-4 border-white">
                    {step.id}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-green-700 transition-colors">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed px-2">
                  {step.desc}
                </p>
                
                {/* Mobile Connector */}
                {index !== steps.length - 1 && (
                  <div className="md:hidden mt-8 mb-4">
                    <ArrowRight className="w-6 h-6 text-slate-300 mx-auto rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
