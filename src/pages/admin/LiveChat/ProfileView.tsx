import React from 'react';
import { AgentProfile } from '../../../Type/LiveChatTypes';
import { Mail, Phone, BadgeCheck, Clock, Shield, MapPin } from 'lucide-react';

interface ProfileViewProps {
  agent: AgentProfile;
  onBack: () => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ agent, onBack }) => {
   console.log(agent);
   
  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
           <h1 className="text-2xl font-bold text-slate-800">Agent Profile</h1>
           <button onClick={onBack} className="text-sm text-blue-600 hover:underline font-bold">Back to Dashboard</button>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Cover Banner */}
          <div className="h-36 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
          
          <div className="px-8 pb-8">
            <div className="relative flex flex-col md:flex-row justify-between items-end -mt-12 mb-8 gap-4">
               <div className="flex items-end gap-5">
                  <img src={agent?.avatar} alt={agent?.name} className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg bg-white object-cover" />
                  <div className="mb-2">
                     <h2 className="text-2xl font-bold text-slate-900">{agent?.name}</h2>
                     <p className="text-slate-500 text-sm flex items-center gap-1 font-medium">
                        <BadgeCheck size={16} className="text-blue-500" /> Senior Support Specialist
                     </p>
                  </div>
               </div>
               <div className="mb-2">
                 <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold bg-green-50 text-green-700 border border-green-200 shadow-sm">
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse"></span>
                    Online & Active
                 </span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Personal Information</h3>
                    <div className="space-y-4">
                       <div className="flex items-center gap-4 text-slate-700">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500">
                             <Shield size={18} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Employee ID</p>
                             <p className="font-bold text-slate-800">{agent?.id}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-4 text-slate-700">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500">
                             <Mail size={18} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Email Address</p>
                             <p className="font-bold text-slate-800">{agent?.email}</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-4 text-slate-700">
                          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500">
                             <Phone size={18} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Contact</p>
                             <p className="font-bold text-slate-800">+91 98765 43210</p>
                          </div>
                       </div>
                    </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Shift & Performance</h3>
                    <div className="space-y-4">
                       <div className="flex items-center gap-4 text-slate-700">
                          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
                             <Clock size={18} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Current Shift</p>
                             <p className="font-bold text-slate-800">{agent?.shift} (09:00 AM - 06:00 PM IST)</p>
                          </div>
                       </div>
                       <div className="flex items-center gap-4 text-slate-700">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
                             <MapPin size={18} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-slate-400 uppercase">Base Location</p>
                             <p className="font-bold text-slate-800">Bangalore, Karnataka</p>
                          </div>
                       </div>
                       
                       <div className="mt-6 p-5 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex justify-between items-center mb-2">
                             <span className="text-sm font-bold text-slate-600">Weekly Target</span>
                             <span className="text-lg font-bold text-slate-900">{agent?.totalAssigns || 0} / 60</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2.5">
                             <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2.5 rounded-full shadow-sm" style={{ width: '70%' }}></div>
                          </div>
                          <p className="text-xs text-slate-400 mt-2 font-medium">Top 5% performance in Mumbai region</p>
                       </div>
                    </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;