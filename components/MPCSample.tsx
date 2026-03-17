'use client';

import React, { useState, useRef, useEffect } from 'react';
import { VolumeKnob, MacroKnob, EncoderKnob } from './Knobs';
import { Pad } from './Pad';
import { Button } from './Button';
import { LCDScreen } from './LCDScreen';
import { Fader } from './Fader';
import { LEDMeter } from './LEDMeter';

export default function MPCSample() {
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [fileName, setFileName] = useState<string>('');
  
  // Knob states
  const [volume, setVolume] = useState(80);
  const [k1, setK1] = useState(50); // Cutoff default 50%
  const [k2, setK2] = useState(15); // Resonance default 15%
  const [k3, setK3] = useState(100); // Pitch default 100%
  const [encoder, setEncoder] = useState(0);
  
  // FX Mode states
  const [isKnobFxActive, setIsKnobFxActive] = useState(false);
  const [selectedFx, setSelectedFx] = useState('LP Filter');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Initialize AudioContext on mount
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = ctx;
    
    // Setup nodes
    masterGainRef.current = ctx.createGain();
    filterNodeRef.current = ctx.createBiquadFilter();
    
    filterNodeRef.current.type = 'lowpass';
    
    // Connect chain: source -> filter -> masterGain -> destination
    filterNodeRef.current.connect(masterGainRef.current);
    masterGainRef.current.connect(ctx.destination);
    
    return () => {
      ctx.close();
    };
  }, []);

  // Update volume
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = volume / 100;
    }
  }, [volume]);

  // Update filter based on selected FX and knobs
  useEffect(() => {
    if (filterNodeRef.current) {
      // Map 0-100 to 20Hz-20000Hz logarithmically for cutoff
      const minFreq = 20;
      const maxFreq = 20000;
      const cutoff = minFreq * Math.pow(maxFreq / minFreq, k1 / 100);
      // Map 0-100 to 0-20 resonance
      const qValue = (k2 / 100) * 20;

      if (selectedFx === 'LP Filter') {
        filterNodeRef.current.type = 'lowpass';
        filterNodeRef.current.frequency.value = cutoff;
        filterNodeRef.current.Q.value = qValue;
      } else if (selectedFx === 'HP Filter') {
        filterNodeRef.current.type = 'highpass';
        filterNodeRef.current.frequency.value = cutoff;
        filterNodeRef.current.Q.value = qValue;
      } else if (selectedFx === 'BP Filter') {
        filterNodeRef.current.type = 'bandpass';
        filterNodeRef.current.frequency.value = cutoff;
        filterNodeRef.current.Q.value = qValue;
      } else if (selectedFx === 'Comb Filter') {
        filterNodeRef.current.type = 'notch';
        filterNodeRef.current.frequency.value = cutoff;
        filterNodeRef.current.Q.value = qValue;
      } else if (selectedFx === 'LoFi') {
        filterNodeRef.current.type = 'lowpass';
        filterNodeRef.current.frequency.value = 2000 + (k1 / 100) * 4000; // lower cutoff
        filterNodeRef.current.Q.value = 0;
      } else if (selectedFx === 'Beat Repeat' || selectedFx === 'Delay' || selectedFx === 'Reverb') {
        // Just a placeholder, use a lowpass filter to show it's doing something
        filterNodeRef.current.type = 'lowpass';
        filterNodeRef.current.frequency.value = 10000;
      } else {
        // Default
        filterNodeRef.current.type = 'allpass';
      }
    }
  }, [k1, k2, selectedFx]);

  const loadAudioFile = async (file: File) => {
    if (!file || !audioContextRef.current) return;
    setFileName(file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const decodedBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      setAudioBuffer(decodedBuffer);
    } catch (error) {
      console.error("Error decoding audio data:", error);
      setFileName("ERROR LOADING");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadAudioFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      loadAudioFile(file);
    }
  };

  const playSample = (padIndex: number) => {
    if (!audioBuffer || !audioContextRef.current || !filterNodeRef.current) return;
    
    // Resume context if suspended (browser autoplay policy)
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    
    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    
    // Calculate playback rate based on pad index (1-16) and K3 (Pitch)
    // Pad 5 is original pitch. K3 gives +/- 1 octave (12 semitones)
    const semitoneOffset = (padIndex - 5) + ((k3 - 50) / 50 * 12);
    source.playbackRate.value = Math.pow(2, semitoneOffset / 12);
    
    source.connect(filterNodeRef.current);
    source.start();
  };

  // Determine knob labels based on selected FX
  let k1Label = "CUTOFF";
  let k2Label = "RESO";
  let k3Label = "PITCH";

  if (selectedFx === 'Delay') {
    k1Label = "TIME"; k2Label = "FEEDBACK"; k3Label = "MIX";
  } else if (selectedFx === 'Reverb') {
    k1Label = "SIZE"; k2Label = "DECAY"; k3Label = "MIX";
  } else if (selectedFx === 'LoFi') {
    k1Label = "BIT DEPTH"; k2Label = "RATE"; k3Label = "MIX";
  } else if (selectedFx === 'Chorus' || selectedFx === 'Flanger' || selectedFx === 'Phaser') {
    k1Label = "RATE"; k2Label = "DEPTH"; k3Label = "MIX";
  } else if (selectedFx === 'Beat Repeat') {
    k1Label = "GRID"; k2Label = "LENGTH"; k3Label = "MIX";
  }

  return (
    <div 
      className="w-full max-w-[820px] aspect-[4/5] bg-[#e4e5e0] bg-[radial-gradient(circle_at_50%_0%,#f0f1ec_0%,#d8d9d4_100%)] rounded-xl shadow-[0_30px_60px_rgba(0,0,0,0.6),inset_0_1px_2px_rgba(255,255,255,0.8)] overflow-hidden flex flex-col relative border border-neutral-400"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="audio/*" 
        className="hidden" 
      />
      
      {/* Top Black Panel */}
      <div className="h-[25%] bg-[#111] w-full p-4 flex items-center border-b-4 border-neutral-500 relative shadow-[0_4px_10px_rgba(0,0,0,0.3)] z-10">
        {/* Left: Logo & Volume */}
        <div className="w-[20%] flex flex-col items-center justify-center h-full relative">
          <div className="absolute top-0 left-2 text-[#e60000] font-black text-2xl tracking-tighter drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            AKAI
            <div className="text-[10px] font-serif italic text-[#cc0000] leading-none tracking-normal">professional</div>
          </div>
          <div className="mt-8 flex flex-col items-center">
            <VolumeKnob value={volume} onChange={setVolume} />
            <div className="text-white/80 text-[8px] mt-2 font-sans tracking-widest font-semibold text-center leading-tight">MAIN<br/>VOLUME</div>
          </div>
        </div>

        {/* Center: LCD Screen */}
        <div className="w-[50%] flex justify-center items-center h-full">
          <LCDScreen 
            audioBuffer={audioBuffer} 
            fileName={fileName} 
            isKnobFxActive={isKnobFxActive}
            selectedFx={selectedFx}
            setSelectedFx={setSelectedFx}
            k1={k1}
            k2={k2}
            k3={k3}
            k1Label={k1Label}
            k2Label={k2Label}
            k3Label={k3Label}
          />
        </div>

        {/* Right: Text, Meters, Speaker */}
        <div className="w-[30%] flex flex-col h-full relative">
          <div className="absolute top-0 right-2 text-[#e60000] font-bold text-xl tracking-widest drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
            MPC SAMPLE
          </div>
          <div className="flex justify-end items-center h-full mt-6 gap-4 pr-2">
            <div className="flex gap-1.5">
              <LEDMeter />
              <LEDMeter />
            </div>
            <div className="w-24 h-16 bg-[#1a1a1a] rounded-sm border-2 border-[#2a2a2a] grid grid-cols-8 grid-rows-5 gap-[1px] p-1 shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]">
               {/* Speaker Grill Pattern */}
               {Array.from({length: 40}).map((_, i) => (
                 <div key={i} className="bg-black rounded-full opacity-80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]"></div>
               ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 p-4 flex gap-4 relative">
        {/* Subtle plastic texture overlay */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjZmZmIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMDAwIiAvPgo8L3N2Zz4=')]"></div>
        
        {/* Left Column */}
        <div className="w-[18%] flex flex-col justify-between relative z-10">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-[6px] font-bold text-neutral-500 tracking-wider w-full text-center">MODE</span>
            </div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="SAMPLE" color="grey" active={!isKnobFxActive} onClick={() => setIsKnobFxActive(false)} />
              <Button label="SEQ" color="grey" />
            </div>
            
            <div className="flex justify-between mt-3 mb-1">
              <span className="text-[6px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">INPUT CONFIG</span>
              <span className="text-[6px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">STEP EDIT</span>
            </div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="PAD FX" color="orange" />
              <Button label="KNOB FX" color="orange" active={isKnobFxActive} onClick={() => setIsKnobFxActive(true)} />
            </div>
            <div className="flex justify-between mt-0.5 mb-2">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">FLEX BEAT</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">FX SELECT</span>
            </div>

            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="SHIFT" color="black" />
              <Button label="PAD BANK" color="grey" />
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center my-4">
            <Fader />
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="ERASE" color="grey" />
              <Button label="NOTE REPEAT" color="grey" labelClassName="text-[6px] leading-tight text-center" />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">COPY</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">TRIPLET</span>
            </div>
          </div>
        </div>

        {/* Center Column */}
        <div className="w-[64%] flex flex-col relative z-10">
          <div className="flex justify-center gap-12 mb-4">
            <MacroKnob label={k1Label} value={k1} onChange={setK1} />
            <MacroKnob label={k2Label} value={k2} onChange={setK2} />
            <MacroKnob label={k3Label} value={k3} onChange={setK3} />
          </div>
          
          <div className="grid grid-cols-4 gap-2 flex-1">
             {/* 16 Pads */}
             <Pad index={13} label="TRIM SAMPLE" onPlay={() => playSample(13)} />
             <Pad index={14} label="TIME CORRECT" onPlay={() => playSample(14)} />
             <Pad index={15} label="WARP" onPlay={() => playSample(15)} />
             <Pad index={16} label="PROJECT" onPlay={() => playSample(16)} />
             
             <Pad index={9} label="FADER" onPlay={() => playSample(9)} />
             <Pad index={10} label="REC QUANTIZE" onPlay={() => playSample(10)} />
             <Pad index={11} label="RESAMPLE" onPlay={() => playSample(11)} />
             <Pad index={12} label="SONG" onPlay={() => playSample(12)} />
             
             <Pad index={5} label="COMPRESSOR" activeColor="yellow" isActive onPlay={() => playSample(5)} />
             <Pad index={6} label="HALF SPEED" onPlay={() => playSample(6)} />
             <Pad index={7} label="DOUBLE SPEED" onPlay={() => playSample(7)} />
             <Pad index={8} label="MIDI CONFIG" onPlay={() => playSample(8)} />
             
             <Pad index={1} label="FULL LEVEL" labelPosition="bottom" onPlay={() => playSample(1)} />
             <Pad index={2} label="HALF SEQ" labelPosition="bottom" onPlay={() => playSample(2)} />
             <Pad index={3} label="DOUBLE SEQ" labelPosition="bottom" onPlay={() => playSample(3)} />
             <Pad index={4} label="COUNT-IN" labelPosition="bottom" onPlay={() => playSample(4)} />
          </div>
        </div>

        {/* Right Column */}
        <div className="w-[18%] flex flex-col justify-between relative z-10">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-[6px] font-bold text-neutral-500 tracking-wider w-full text-center">PAD PLAY</span>
            </div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="CHOP" color="blue" />
              <Button label="MUTE" color="blue" />
            </div>
            <div className="flex justify-between mt-1 mb-1">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">NOTE ON</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">UNMUTE ALL</span>
            </div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="LOOP" color="blue" />
              <Button label="16 LEVELS" color="blue" labelClassName="text-[6px] leading-tight text-center" />
            </div>
            <div className="flex justify-between mt-1 mb-3">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">REVERSE</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">TYPE</span>
            </div>

            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="SAMPLE SELECT" color="dark" labelClassName="text-[5px] leading-tight text-center" onClick={() => fileInputRef.current?.click()} />
              <Button label="TAP TEMPO" color="dark" labelClassName="text-[5px] leading-tight text-center" />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">SAVE SAMPLE</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">METRO</span>
            </div>
          </div>

          <div className="flex justify-center my-4 relative">
            <EncoderKnob value={encoder} onChange={setEncoder} />
            <div className="absolute right-0 top-1/2 -translate-y-1/2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral-500">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                <line x1="12" x2="12" y1="19" y2="22"></line>
              </svg>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2 mb-2">
              <Button label="UNDO" color="grey" labelClassName="text-[6px]" />
              <Button label="REDO" color="grey" labelClassName="text-[6px]" />
            </div>
            
            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2 mb-2">
              <Button label="-" color="dark" />
              <Button label="+" color="dark" />
            </div>

            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="SAMPLE RECORD" color="dark" labelClassName="text-[5px] leading-tight text-center text-red-500" />
              <Button label="SEQ RECORD" color="dark" labelClassName="text-[5px] leading-tight text-center text-red-500" />
            </div>
            <div className="flex justify-between mt-1 mb-2">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">RECALL</span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">RECALL</span>
            </div>

            <div className="grid grid-cols-2 gap-x-1.5 gap-y-2">
              <Button label="■" color="dark" />
              <Button label="▶" color="dark" activeColor="green" />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center"></span>
              <span className="text-[5px] font-bold text-neutral-500 tracking-wider w-1/2 text-center">CONTINUE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Wrist Rest */}
      <div className="h-16 bg-gradient-to-b from-[#8a8d91] to-[#6a6d70] w-[96%] mx-auto rounded-t-xl border-t border-neutral-300 shadow-[inset_0_4px_6px_rgba(255,255,255,0.2),0_-2px_4px_rgba(0,0,0,0.1)] mb-0 flex-shrink-0 relative z-10">
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iNCIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwIiAvPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjZmZmIiAvPgo8L3N2Zz4=')]"></div>
      </div>
    </div>
  );
}
