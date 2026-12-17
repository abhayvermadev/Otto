import React from 'react';

interface TypingIndicatorProps {
  isNightMode?: boolean;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ isNightMode = false }) => {
  return (
    <div
      className={`rounded-2xl rounded-bl-xs px-4 py-3 flex items-center gap-3 transition-colors ${
        isNightMode
          ? 'bg-white/12 backdrop-blur-xs border border-white/15 shadow-[0_2px_12px_rgba(0,0,0,0.1)]'
          : 'bg-white border border-[#E8E1D5] shadow-[0_2px_12px_rgba(0,0,0,0.02)]'
      }`}
    >
      <div className="flex items-center gap-1.5 h-4 px-0.5">
        <span
          className={`w-2 h-2 rounded-full animate-bounce [animation-delay:-0.32s] ${
            isNightMode ? 'bg-[#98CDEC]' : 'bg-[#8C7355]'
          }`}
        />
        <span
          className={`w-2 h-2 rounded-full animate-bounce [animation-delay:-0.16s] ${
            isNightMode ? 'bg-[#98CDEC]' : 'bg-[#8C7355]'
          }`}
        />
        <span
          className={`w-2 h-2 rounded-full animate-bounce ${
            isNightMode ? 'bg-[#98CDEC]' : 'bg-[#8C7355]'
          }`}
        />
      </div>
      <span className={`text-xs ${isNightMode ? 'text-white/60' : 'text-[#7D7061]'}`}>
        Otto is reflecting...
      </span>
    </div>
  );
};
