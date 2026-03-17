import React, { useEffect, useRef } from 'react';

interface LCDScreenProps {
  audioBuffer: AudioBuffer | null;
  fileName: string;
  isKnobFxActive?: boolean;
  selectedFx?: string;
  setSelectedFx?: (fx: string) => void;
  k1?: number;
  k2?: number;
  k3?: number;
  k1Label?: string;
  k2Label?: string;
  k3Label?: string;
}

const FX_LIST = [
  ['Beat Repeat', 'Res Stopper', 'Delay', 'Reverb'],
  ['Ring Mod', 'LoFi', 'Color', 'DrumSynth'],
  ['Comb Filter', 'LP Filter', 'HP Filter', 'BP Filter'],
  ['Half Speed', 'Chorus', 'Flanger', 'Phaser']
];

export function LCDScreen({ 
  audioBuffer, 
  fileName, 
  isKnobFxActive = false,
  selectedFx = 'LP Filter',
  setSelectedFx,
  k1 = 50,
  k2 = 15,
  k3 = 100,
  k1Label = 'CUTOFF',
  k2Label = 'RESO',
  k3Label = 'PITCH'
}: LCDScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isKnobFxActive || !audioBuffer || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const data = audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / canvas.width);
    const amp = canvas.height / 2;

    ctx.fillStyle = '#ffaa00';
    
    // Draw waveform
    for (let i = 0; i < canvas.width; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[(i * step) + j];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      
      const y = (1 + min) * amp;
      const height = Math.max(1, (max - min) * amp);
      
      ctx.fillRect(i, y, 1, height);
    }
  }, [audioBuffer, isKnobFxActive]);

  if (isKnobFxActive) {
    return (
      <div className="w-[280px] h-[120px] bg-[#050505] border-[4px] border-[#1a1a1a] rounded-md p-1.5 flex flex-col relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,1)]">
        {/* Scanlines */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] z-20"></div>
        
        {/* Header */}
        <div className="flex justify-between text-[8px] text-white/60 font-mono border-b border-white/20 pb-1 px-2 relative z-10">
          <span className="text-white bg-white/20 px-1.5 rounded-sm shadow-[0_0_4px_rgba(255,255,255,0.3)]">Latch</span>
          <span className="text-[#ffaa00]">FX MENU</span>
        </div>

        {/* FX Grid */}
        <div className="flex-1 flex flex-col justify-center gap-[2px] mt-1 relative z-30 px-1">
          {FX_LIST.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-[2px]">
              {row.map((fx) => {
                const isSelected = fx === selectedFx;
                return (
                  <button
                    key={fx}
                    type="button"
                    onClick={() => setSelectedFx && setSelectedFx(fx)}
                    className={`flex-1 text-[6px] font-mono py-0.5 rounded-sm border cursor-pointer pointer-events-auto ${
                      isSelected 
                        ? 'bg-[#ffaa00] text-black border-[#ffaa00] shadow-[0_0_4px_#ffaa00]' 
                        : 'bg-transparent text-white/70 border-white/20 hover:bg-white/10'
                    }`}
                  >
                    {fx}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Parameter Bars */}
        <div className="flex justify-between gap-2 text-[6px] text-white/60 font-mono mt-1.5 px-1 relative z-10">
          <div className="flex-1 flex flex-col">
            <span>{k1Label}</span>
            <div className="w-full h-[3px] bg-white/20 mt-0.5 rounded-sm overflow-hidden">
              <div 
                className="h-full bg-[#ffaa00] shadow-[0_0_4px_#ffaa00]" 
                style={{ width: `${k1}%` }}
              ></div>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <span>{k2Label}</span>
            <div className="w-full h-[3px] bg-white/20 mt-0.5 rounded-sm overflow-hidden">
              <div 
                className="h-full bg-[#ffaa00] shadow-[0_0_4px_#ffaa00]" 
                style={{ width: `${k2}%` }}
              ></div>
            </div>
          </div>
          <div className="flex-1 flex flex-col">
            <span>{k3Label}</span>
            <div className="w-full h-[3px] bg-white/20 mt-0.5 rounded-sm overflow-hidden">
              <div 
                className="h-full bg-[#ffaa00] shadow-[0_0_4px_#ffaa00]" 
                style={{ width: `${k3}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[280px] h-[120px] bg-[#050505] border-[4px] border-[#1a1a1a] rounded-md p-1.5 flex flex-col relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,1)]">
      {/* Scanlines */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.25)_50%)] bg-[length:100%_4px] z-20"></div>
      
      {/* Header */}
      <div className="flex justify-between text-[8px] text-white/60 font-mono border-b border-white/20 pb-1 px-2 relative z-10">
        <span className="text-white bg-white/20 px-1.5 rounded-sm shadow-[0_0_4px_rgba(255,255,255,0.3)]">Trim</span>
        <span>Tune</span>
        <span>Filter</span>
      </div>
      
      {/* Info */}
      <div className="flex items-center gap-2 text-[8px] text-white/80 font-mono mt-1.5 px-1 relative z-10">
        <span className="text-[#ffaa00] shadow-[0_0_4px_#ffaa00]">A01</span>
        <span className="truncate max-w-[80px]">{fileName}</span>
        <span>85</span>
        <span>S1ab001</span>
        <div className="flex gap-1 ml-auto">
          <span className="border border-white/30 px-1 rounded-sm">🎵</span>
          <span className="border border-white/30 px-1 rounded-sm">⟲</span>
          <span className="border border-white/30 px-1 rounded-sm">16</span>
        </div>
      </div>

      {/* Waveform */}
      <div className="flex-1 w-full flex items-center justify-center relative mt-1.5 px-1 z-10">
         {audioBuffer ? (
           <canvas 
             ref={canvasRef} 
             width={260} 
             height={40} 
             className="w-full h-10 opacity-90 drop-shadow-[0_0_4px_#ffaa00]"
           />
         ) : (
           <div className="w-full h-10 flex items-center justify-center text-[#ffaa00] text-[8px] font-mono opacity-50">
             NO SAMPLE LOADED
           </div>
         )}
         
         {/* Markers */}
         <div className="absolute left-6 top-0 bottom-0 w-[1px] bg-white/90 shadow-[0_0_4px_white] z-10">
           <div className="absolute -top-1 -left-1 w-0 h-0 border-l-[3px] border-r-[3px] border-t-[3px] border-transparent border-t-white"></div>
         </div>
         <div className="absolute right-12 top-0 bottom-0 w-[1px] bg-white/90 shadow-[0_0_4px_white] z-10">
           <div className="absolute -bottom-1 -left-1 w-0 h-0 border-l-[3px] border-r-[3px] border-b-[3px] border-transparent border-b-white"></div>
         </div>
         {/* Loop Region Highlight */}
         <div className="absolute left-6 right-12 top-0 bottom-0 bg-[#00aaff]/20 border-x border-[#00aaff]/40"></div>
      </div>

      {/* Footer */}
      <div className="flex justify-between text-[8px] text-white/60 font-mono mt-1.5 px-1 relative z-10">
        <div className="flex flex-col">
          <span>Start</span>
          <div className="w-12 h-0.5 bg-white/30 mt-0.5"><div className="w-3 h-full bg-white shadow-[0_0_4px_white]"></div></div>
        </div>
        <div className="flex flex-col">
          <span>End</span>
          <div className="w-12 h-0.5 bg-white/30 mt-0.5"><div className="w-full h-full bg-white shadow-[0_0_4px_white]"></div></div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[#00aaff] shadow-[0_0_4px_#00aaff]">Loop</span>
          <span className="text-white/80 mt-0.5 text-[6px]">🔒</span>
        </div>
      </div>
    </div>
  );
}
