import React, { useState } from 'react';

interface PadProps {
  index: number;
  label: string;
  activeColor?: 'blue' | 'yellow' | 'orange';
  isActive?: boolean;
  labelPosition?: 'top' | 'bottom';
  onPlay?: () => void;
}

export function Pad({ index, label, activeColor = 'yellow', isActive = false, labelPosition = 'bottom', onPlay }: PadProps) {
  const [isPressed, setIsPressed] = useState(false);

  const handlePress = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); // Prevent double firing on touch devices
    setIsPressed(true);
    if (onPlay) onPlay();
  };

  const handleRelease = () => {
    setIsPressed(false);
  };

  const currentlyActive = isActive || isPressed;
  
  const glowColor = currentlyActive 
    ? 'shadow-[0_0_15px_rgba(255,204,0,0.6),inset_0_0_20px_rgba(255,204,0,0.8)]' 
    : 'shadow-[inset_0_2px_8px_rgba(255,255,255,0.2),inset_0_-2px_8px_rgba(0,0,0,0.2)]';
    
  const borderColor = currentlyActive ? 'border-[#ffcc00]' : 'border-[#4488ff]';
  const activeBg = currentlyActive ? 'bg-[#ffcc00]' : 'bg-[#9ba0a5]';

  return (
    <div className="relative w-full aspect-square">
      <div 
        className="absolute inset-0 group"
        onMouseDown={handlePress}
        onMouseUp={handleRelease}
        onMouseLeave={handleRelease}
        onTouchStart={handlePress}
        onTouchEnd={handleRelease}
      >
        {/* Base shadow for depth */}
        <div className="absolute inset-0 bg-neutral-800 rounded-md translate-y-1 shadow-sm"></div>
        {/* Main Pad */}
        <div className={`absolute inset-0 rounded-md border-[3px] ${borderColor} ${activeBg} ${glowColor} transition-all duration-75 cursor-pointer ${currentlyActive ? 'translate-y-1 shadow-[inset_0_1px_4px_rgba(0,0,0,0.4)]' : 'hover:brightness-110'} flex flex-col justify-between p-1`}>
           {labelPosition === 'top' && (
             <div className="flex justify-between w-full">
               <span className="text-[7px] font-bold text-black/60">{index}</span>
               <span className="text-[6px] font-bold text-black/60 uppercase text-right leading-tight">{label}</span>
             </div>
           )}
           <div className="flex-1"></div>
           {labelPosition === 'bottom' && (
             <div className="flex justify-between w-full items-end">
               <span className="text-[7px] font-bold text-black/60">{index}</span>
               <span className="text-[6px] font-bold text-black/60 uppercase text-right leading-tight">{label}</span>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
