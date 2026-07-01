import React, { useState, useRef } from 'react';
import { Compass, RotateCw, ZoomIn, ZoomOut, Move } from 'lucide-react';

interface VirtualTourViewerProps {
  propertyName: string;
}

export default function VirtualTourViewer({ propertyName }: VirtualTourViewerProps) {
  const [activeCamera, setActiveCamera] = useState<'hall' | 'bedroom' | 'balcony'>('hall');
  const [pan, setPan] = useState(0);
  const [zoom, setZoom] = useState(1);
  const isDragging = useRef(false);
  const startX = useRef(0);

  const cameras = {
    hall: {
      name: 'Grand Living Hall',
      image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?q=80&w=1600&auto=format&fit=crop'
    },
    bedroom: {
      name: 'Master Suite',
      image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?q=80&w=1600&auto=format&fit=crop'
    },
    balcony: {
      name: 'Panoramic Skyline Balcony',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=1600&auto=format&fit=crop'
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.clientX - pan;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const currentPan = e.clientX - startX.current;
    // Roll the background repeating offset
    setPan(currentPan % 1600);
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  // Compass degrees based on current pan offset
  const degree = Math.round((Math.abs(pan) / 1600) * 360) % 360;
  const compassDirections = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const compassDir = compassDirections[Math.floor((degree + 22.5) / 45) % 8];

  return (
    <div className="relative rounded-2xl border border-slate-800 bg-black overflow-hidden h-64 select-none">
      {/* 360 Viewport with continuous background wrapping */}
      <div 
        className="absolute inset-0 cursor-grab active:cursor-grabbing bg-cover bg-center transition-transform duration-100"
        style={{
          backgroundImage: `url('${cameras[activeCamera].image}')`,
          backgroundPosition: `${pan}px center`,
          transform: `scale(${zoom})`,
          backgroundSize: '250% 100%'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />

      {/* Virtual grid overlay lines */}
      <div className="absolute inset-0 border border-cyan-500/10 pointer-events-none flex items-center justify-center">
        <div className="w-full h-[1px] bg-cyan-500/5" />
        <div className="h-full w-[1px] bg-cyan-500/5" />
      </div>

      {/* TOP HUD BADGES */}
      <div className="absolute top-3 left-3 flex gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded bg-black/85 border border-slate-800 text-[10px] font-mono font-bold text-cyan-400 flex items-center gap-1.5 uppercase">
          <RotateCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
          360° VIRTUAL PREVIEW
        </span>
        <span className="px-2.5 py-1 rounded bg-black/85 border border-slate-800 text-[10px] font-mono font-bold text-slate-300">
          {cameras[activeCamera].name}
        </span>
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-1">
        <button 
          onClick={() => setZoom(prev => Math.min(1.8, prev + 0.1))}
          className="p-1.5 rounded bg-black/80 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button 
          onClick={() => setZoom(prev => Math.max(1, prev - 0.1))}
          className="p-1.5 rounded bg-black/80 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* COMPASS OVERLAY */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/85 border border-slate-800 rounded-full flex items-center gap-2 text-[10px] font-mono font-bold text-cyan-400 pointer-events-none">
        <Compass className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
        <span>BEARING: {degree}° {compassDir}</span>
      </div>

      {/* BOTTOM CONTROL AND CAMERA SELECTORS */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between">
        {/* Camera Hotspots */}
        <div className="flex gap-1 bg-black/85 p-1 rounded-lg border border-slate-800">
          {(Object.keys(cameras) as Array<keyof typeof cameras>).map((cam) => (
            <button
              key={cam}
              onClick={() => setActiveCamera(cam)}
              className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-tight transition cursor-pointer ${
                activeCamera === cam
                  ? 'bg-cyan-950 text-cyan-400 border border-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cam}
            </button>
          ))}
        </div>

        {/* Swipe instruction */}
        <div className="text-[9px] font-mono text-slate-500 pointer-events-none flex items-center gap-1.5 bg-black/80 px-2.5 py-1 rounded-lg border border-slate-800">
          <Move className="w-3.5 h-3.5" /> DRAG TO PAN & ROTATE
        </div>
      </div>
    </div>
  );
}
