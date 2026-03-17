import React from 'react';

export function Fader() {
  return (
    <div className="relative w-8 h-32 bg-[#2a2a2a] rounded-sm shadow-[inset_0_4px_8px_rgba(0,0,0,0.6)] border border-neutral-700 flex justify-center">
      {/* Track */}
      <div className="w-1.5 h-full bg-black shadow-[inset_0_1px_3px_rgba(0,0,0,1)]"></div>
      
      {/* Fader Cap */}
      <div className="absolute top-1/2 -translate-y-1/2 w-10 h-14 bg-gradient-to-b from-[#e0e0e0] to-[#b0b0b0] rounded-sm shadow-[0_6px_8px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.8),inset_0_-1px_2px_rgba(0,0,0,0.4)] border border-neutral-400 flex flex-col items-center justify-center cursor-ns-resize">
        <div className="w-8 h-1 bg-[#333] shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)] rounded-full"></div>
      </div>
    </div>
  );
}
