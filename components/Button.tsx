import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps {
  label: string;
  color: 'dark' | 'grey' | 'orange' | 'blue' | 'black';
  activeColor?: 'green' | 'red';
  active?: boolean;
  className?: string;
  labelClassName?: string;
  onClick?: () => void;
}

export function Button({ label, color, activeColor, active, className, labelClassName, onClick }: ButtonProps) {
  const baseColors = {
    dark: 'bg-gradient-to-b from-[#5a5d60] to-[#4a4d50] border-[#3a3d40] text-white',
    grey: 'bg-gradient-to-b from-[#d0d4d8] to-[#b0b4b8] border-[#909498] text-black',
    orange: 'bg-gradient-to-b from-[#ff8844] to-[#ff6611] border-[#cc4400] text-white',
    blue: 'bg-gradient-to-b from-[#44aaff] to-[#1188ff] border-[#0066cc] text-white',
    black: 'bg-gradient-to-b from-[#2a2a2a] to-[#1a1a1a] border-[#0a0a0a] text-white',
  };

  return (
    <div className={cn("relative w-full h-8 group", className)} onClick={onClick}>
      {/* Base shadow */}
      <div className={cn("absolute inset-0 rounded-sm translate-y-1 shadow-sm", baseColors[color].split(' ')[1].replace('border-', 'bg-'))}></div>
      {/* Button surface */}
      <div className={cn(
        "absolute inset-0 rounded-sm border flex items-center justify-center text-[9px] font-bold tracking-wider shadow-[inset_0_1px_2px_rgba(255,255,255,0.3),0_1px_2px_rgba(0,0,0,0.2)] cursor-pointer active:translate-y-1 active:shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)] transition-all duration-75 hover:brightness-110",
        baseColors[color],
        labelClassName
      )}>
        {label}
        {active && (
          <div className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-[#ff3333] shadow-[0_0_6px_#ff3333,inset_0_0_2px_white]"></div>
        )}
      </div>
    </div>
  );
}
