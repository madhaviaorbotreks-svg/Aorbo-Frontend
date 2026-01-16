
import React from 'react';
import { User, Role, TeamRoleId } from '../../../Type/SupportDashboardTypes';
import { UserIcon, BriefcaseIcon } from './icons';

interface UserSelectionScreenProps {
  users: User[];
  onSelectUser: (user: User) => void;
}

const UserSelectionScreen: React.FC<UserSelectionScreenProps> = ({ users, onSelectUser }) => {
  const technicalTeam = users.filter(u => u.roleId === TeamRoleId.Technical);
  const accountsTeam = users.filter(u => u.roleId === TeamRoleId.Accounts);

  const UserCard: React.FC<{ user: User }> = ({ user }) => (
    <button
      onClick={() => onSelectUser(user)}
      className="flex flex-col items-center justify-center p-6 bg-white/80 backdrop-blur-sm border border-slate-100 rounded-xl shadow-sm hover:shadow-xl hover:border-indigo-300 hover:scale-105 transition-all duration-300 text-center w-40 h-40 group"
    >
      <div className="bg-slate-100 p-3 rounded-full mb-3 group-hover:bg-indigo-100 transition-colors">
        {user.prefix === Role.Agent ? (
            <UserIcon className="w-8 h-8 text-slate-500 group-hover:text-indigo-600 transition-colors" />
        ) : (
            <BriefcaseIcon className="w-8 h-8 text-slate-500 group-hover:text-indigo-600 transition-colors" />
        )}
      </div>
      <span className="font-bold text-slate-800 group-hover:text-indigo-700 transition-colors">{user.name}</span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide mt-1">{user?.prefix}</span>
    </button>
  );
  
  const TeamSection: React.FC<{ title: string, teamUsers: User[], gradient: string }> = ({ title, teamUsers, gradient }) => (
    <div className={`bg-gradient-to-br ${gradient} p-8 rounded-2xl shadow-lg border border-white/20`}>
      <h2 className="text-2xl font-extrabold text-white mb-6 text-center drop-shadow-sm">{title}</h2>
      <div className="flex flex-wrap gap-6 justify-center">
        {teamUsers.map(user => <UserCard key={user.id} user={user} />)}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000"></div>
      </div>

      <div className="w-full max-w-5xl mx-auto z-10">
        <h1 className="text-5xl font-black text-center text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600 mb-12 drop-shadow-sm">
            Support Dashboard
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <TeamSection 
                title="Technical Team" 
                teamUsers={technicalTeam} 
                gradient="from-violet-500 to-purple-600"
            />
           <TeamSection 
                title="Accounts Team" 
                teamUsers={accountsTeam} 
                gradient="from-fuchsia-500 to-pink-600"
            />
        </div>
      </div>
    </div>
  );
};

export default UserSelectionScreen;
