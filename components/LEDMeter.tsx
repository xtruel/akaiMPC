import React from 'react';

export function LEDMeter() {
  return (
    <div className="flex flex-col gap-1 bg-black/50 p-1 rounded-sm border border-white/10">
      <div className="w-2 h-1 bg-[#ff0000] shadow-[0_0_6px_#ff0000] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#330000] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#ffaa00] shadow-[0_0_6px_#ffaa00] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#ffaa00] shadow-[0_0_6px_#ffaa00] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#00ff00] shadow-[0_0_6px_#00ff00] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#00ff00] shadow-[0_0_6px_#00ff00] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#00ff00] shadow-[0_0_6px_#00ff00] rounded-sm"></div>
      <div className="w-2 h-1 bg-[#00ff00] shadow-[0_0_6px_#00ff00] rounded-sm"></div>
    </div>
  );
}
