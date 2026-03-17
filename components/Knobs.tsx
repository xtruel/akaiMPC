import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';

function useKnobDrag(value: number, onChange?: (val: number) => void, min = 0, max = 100) {
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const startValue = useRef(value);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDragging(true);
    startY.current = e.clientY;
    startValue.current = value;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const deltaY = startY.current - e.clientY;
    // 1 pixel = 1 unit
    let newValue = startValue.current + deltaY;
    newValue = Math.max(min, Math.min(max, newValue));
    if (onChange) onChange(newValue);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture(e.pointerId);
  };

  return { handlePointerDown, handlePointerMove, handlePointerUp, isDragging };
}

interface KnobProps {
  value?: number;
  onChange?: (val: number) => void;
}

export function VolumeKnob({ value = 80, onChange }: KnobProps) {
  const { handlePointerDown, handlePointerMove, handlePointerUp, isDragging } = useKnobDrag(value, onChange);
  
  // Map 0-100 to -135deg to +135deg
  const rotation = -135 + (value / 100) * 270;

  return (
    <div 
      className={cn("relative w-16 h-16 flex items-center justify-center touch-none", isDragging ? "cursor-grabbing" : "cursor-grab")}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Outer Ring */}
      <div className="absolute inset-0 rounded-full bg-[#333] shadow-[0_4px_10px_rgba(0,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.1)] pointer-events-none"></div>
      {/* Inner White Knob */}
      <div 
        className="absolute inset-[3px] rounded-full bg-gradient-to-b from-[#f0f0f0] to-[#d0d0d0] shadow-[inset_0_-2px_4px_rgba(0,0,0,0.2),0_2px_4px_rgba(0,0,0,0.5)] flex items-center justify-center pointer-events-none"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {/* Indicator Line */}
        <div className="absolute top-1 w-1 h-5 bg-[#333] rounded-full shadow-[inset_0_1px_1px_rgba(0,0,0,0.5)]"></div>
      </div>
    </div>
  );
}

interface MacroKnobProps extends KnobProps {
  label: string;
}

export function MacroKnob({ label, value = 50, onChange }: MacroKnobProps) {
  const { handlePointerDown, handlePointerMove, handlePointerUp, isDragging } = useKnobDrag(value, onChange);
  
  // Map 0-100 to -135deg to +135deg
  const rotation = -135 + (value / 100) * 270;

  return (
    <div className="flex flex-col items-center gap-1">
      <div 
        className={cn("relative w-12 h-12 flex items-center justify-center touch-none", isDragging ? "cursor-grabbing" : "cursor-grab")}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full bg-[#a0a0a0] shadow-[0_2px_5px_rgba(0,0,0,0.3),inset_0_1px_2px_rgba(255,255,255,0.5)] pointer-events-none"></div>
        {/* Inner White Knob */}
        <div 
          className="absolute inset-[2px] rounded-full bg-gradient-to-b from-[#f0f0f0] to-[#d0d0d0] shadow-[inset_0_-1px_2px_rgba(0,0,0,0.2),0_1px_2px_rgba(0,0,0,0.3)] flex items-center justify-center pointer-events-none"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
           {/* Indicator */}
           <div className="absolute top-1 w-0.5 h-3.5 bg-[#333] rounded-full"></div>
        </div>
      </div>
      <span className="text-[8px] font-bold text-neutral-600 tracking-wider">{label}</span>
    </div>
  );
}

export function EncoderKnob({ value = 0, onChange }: KnobProps) {
  // Encoder might spin endlessly, but let's just make it visually rotate
  const { handlePointerDown, handlePointerMove, handlePointerUp, isDragging } = useKnobDrag(value, onChange, -Infinity, Infinity);
  
  // Map value directly to rotation
  const rotation = value * 5;

  return (
    <div 
      className={cn("relative w-14 h-14 flex items-center justify-center touch-none", isDragging ? "cursor-grabbing" : "cursor-grab")}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Outer Ring */}
      <div className="absolute inset-0 rounded-full bg-[#d0d0d0] shadow-[0_4px_8px_rgba(0,0,0,0.4),inset_0_1px_2px_rgba(255,255,255,0.8)] border border-[#b0b0b0] pointer-events-none overflow-hidden">
        {/* Ridges */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div 
            key={i} 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-full bg-black/5"
            style={{ transform: `rotate(${i * 12}deg)` }}
          ></div>
        ))}
      </div>
      {/* Inner White Knob */}
      <div 
        className="absolute inset-[3px] rounded-full bg-gradient-to-b from-[#f5f5f5] to-[#e0e0e0] shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(0,0,0,0.1)] flex items-center justify-center pointer-events-none z-10"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
         {/* Indicator */}
         <div className="absolute top-1.5 w-1.5 h-1.5 rounded-full bg-[#a0a0a0] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"></div>
      </div>
    </div>
  );
}
