import React from 'react';

interface AvatarProps {
  name: string; // The business name or operator name to generate initials from
  src?: string; // The logo URL
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Avatar: React.FC<AvatarProps> = ({ name, src, size = 'md', className = '' }) => {
  
  // 1. Generate Initials (First letter of first two words, or first 2 letters)
  const getInitials = (text?: string) => {
    if (!text) return 'OP';
    const parts = text.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return text.substring(0, 2).toUpperCase();
  };

  // 2. Deterministic Color Generator based on string input
  const getBackgroundColor = (text?: string) => {
    const colors = [
      'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-600', 
      'bg-lime-600', 'bg-green-600', 'bg-emerald-600', 'bg-teal-600', 
      'bg-cyan-600', 'bg-sky-600', 'bg-blue-600', 'bg-indigo-600', 
      'bg-violet-600', 'bg-purple-600', 'bg-fuchsia-600', 'bg-pink-600', 'bg-rose-600'
    ];
    if (!text) return 'bg-gray-400';
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash % colors.length);
    return colors[index];
  };

  // 3. Size Classes
  const sizeClasses = {
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-xs',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-20 h-20 text-2xl'
  };

  if (src) {
    return (
      <img 
        src={src} 
        alt={name} 
        className={`${sizeClasses[size]} rounded-lg object-cover shadow-sm border border-gray-200 ${className}`} 
      />
    );
  }

  return (
    <div 
      className={`${sizeClasses[size]} rounded-lg flex items-center justify-center font-bold text-white shadow-sm ${getBackgroundColor(name)} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;