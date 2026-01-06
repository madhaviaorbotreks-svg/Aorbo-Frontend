import React from 'react';
import { Users, Star, CalendarCheck } from 'lucide-react';

const Stats = () => {
  const stats = [
    {
      id: 1,
      icon: <Users className="w-8 h-8 text-green-600" />,
      value: "300+",
      label: "Verified Operators",
      description: "Join a network of trusted professionals."
    },
    {
      id: 2,
      icon: <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />,
      value: "4.8/5",
      label: "Average Rating",
      description: "Our partners deliver excellence consistently."
    },
    {
      id: 3,
      icon: <CalendarCheck className="w-8 h-8 text-blue-600" />,
      value: "8,500+",
      label: "Monthly Bookings",
      description: "High demand from adventure seekers."
    }
  ];

  return (
    <section className="py-12 bg-white -mt-16 relative z-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div 
              key={stat.id} 
              className="bg-white rounded-xl p-6 shadow-xl shadow-slate-200/60 border border-slate-100 flex flex-col items-center text-center hover:transform hover:scale-105 transition-transform duration-300"
            >
              <div className="mb-4 p-3 bg-slate-50 rounded-full">
                {stat.icon}
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</h3>
              <p className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-2">{stat.label}</p>
              <p className="text-slate-500 text-sm leading-relaxed">
                {stat.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
