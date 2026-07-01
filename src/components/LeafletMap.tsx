import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ZoomIn, ZoomOut, Layers, Compass, ExternalLink } from 'lucide-react';
import { Property } from '../types';

interface LeafletMapProps {
  properties: Property[];
  selectedProperty: Property | null;
  onSelectProperty: (property: Property) => void;
}

export default function LeafletMap({
  properties,
  selectedProperty,
  onSelectProperty,
}: LeafletMapProps) {
  const [zoom, setZoom] = useState(12);
  const [mapCenter, setMapCenter] = useState({ lat: 19.076, lng: 72.877, name: 'Mumbai Metro Area' });
  const [activePinId, setActivePinId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedProperty) {
      setActivePinId(selectedProperty.id);
      // Center map around property location
      if (selectedProperty.city.toLowerCase().includes('mumbai')) {
        setMapCenter({ lat: 19.076, lng: 72.877, name: 'Bandra West, Mumbai' });
      } else if (selectedProperty.city.toLowerCase().includes('bangalore')) {
        setMapCenter({ lat: 12.9716, lng: 77.5946, name: 'Whitefield, Bangalore' });
      } else if (selectedProperty.city.toLowerCase().includes('chikkaballapur')) {
        setMapCenter({ lat: 13.37, lng: 77.71, name: 'Nandi Hills Outskirts' });
      } else {
        setMapCenter({ lat: 17.385, lng: 78.486, name: 'Hitec City, Hyderabad' });
      }
    }
  }, [selectedProperty]);

  // Handle zooming
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 1, 18));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 1, 8));

  // Determine locations for map simulation
  const getCoordinatesForProperty = (prop: Property) => {
    if (prop.code.includes('101')) return { x: 35, y: 40, lat: "19.0544", lng: "72.8294" }; // Bandra West
    if (prop.code.includes('102')) return { x: 65, y: 55, lat: "12.9698", lng: "77.7499" }; // Whitefield
    if (prop.code.includes('103')) return { x: 50, y: 25, lat: "13.3765", lng: "77.7122" }; // Nandi hills
    if (prop.code.includes('104')) return { x: 25, y: 70, lat: "17.4483", lng: "78.3741" }; // Hitec city
    return { x: 45, y: 45, lat: "19.0760", lng: "72.8777" };
  };

  return (
    <div id="osm-leaflet-panel" className="relative h-96 w-full rounded-2xl overflow-hidden bg-[#090d16] border border-slate-800 flex flex-col justify-end shadow-inner select-none">
      {/* Real-time Vector Map Layout Simulation */}
      <svg className="absolute inset-0 w-full h-full text-slate-900" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="1" />
          </pattern>
        </defs>
        {/* Abstract Map Background Grid */}
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Abstract Water Body Vector Layout (Simulating Arabian Sea & Lakes) */}
        <path d="M-50,200 Q200,320 280,180 T600,450 L1000,600 L1000,-100 L-50,-100 Z" fill="rgba(6, 182, 212, 0.02)" />
        <path d="M400,100 Q450,120 480,90 T550,150 L530,180 Z" fill="rgba(6, 182, 212, 0.03)" />

        {/* Abstract Road Arteries */}
        <path d="M0,180 Q350,150 1000,220" fill="none" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="4" strokeDasharray="5 5" />
        <path d="M150,0 Q250,500 400,1000" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="6" />
        <path d="M700,0 Q600,400 900,1000" fill="none" stroke="rgba(255, 255, 255, 0.02)" strokeWidth="3" />
        <path d="M0,50 Q400,400 1000,900" fill="none" stroke="rgba(6, 182, 212, 0.015)" strokeWidth="2" />

        {/* Dynamic coordinate ring overlay */}
        <circle cx={`${mapCenter.lat * 10 % 100}%`} cy={`${mapCenter.lng * 10 % 100}%`} r="60" fill="none" stroke="rgba(6, 182, 212, 0.05)" strokeWidth="1" />
        <circle cx={`${mapCenter.lat * 10 % 100}%`} cy={`${mapCenter.lng * 10 % 100}%`} r="120" fill="none" stroke="rgba(6, 182, 212, 0.03)" strokeWidth="1" strokeDasharray="3 3" />
      </svg>

      {/* Map Interactive Pins */}
      <div className="absolute inset-0">
        {properties.map((prop) => {
          const coords = getCoordinatesForProperty(prop);
          const isActive = activePinId === prop.id;

          return (
            <div
              key={prop.id}
              className="absolute transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
              style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
              onClick={() => {
                setActivePinId(prop.id);
                onSelectProperty(prop);
              }}
            >
              {/* Pulse circle for selected pin */}
              {isActive && (
                <span className="absolute -inset-4 rounded-full bg-cyan-400/20 border border-cyan-400/40 animate-ping duration-1000"></span>
              )}

              {/* Pin Icon with Custom price indicator label */}
              <div className={`relative flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-all ${
                isActive
                  ? 'bg-cyan-500 border-cyan-400 text-slate-950 font-bold scale-110 shadow-lg shadow-cyan-500/20'
                  : 'bg-slate-900/90 border-slate-700 text-cyan-400 hover:border-cyan-400 hover:scale-105 shadow-md'
              }`}>
                <MapPin className="w-3.5 h-3.5" />
                <span className="text-[10px] font-mono font-semibold">
                  ₹{(prop.price / 100000).toFixed(0)}L
                </span>
              </div>

              {/* Hover Bubble Mini Overlay */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10 w-44 pointer-events-none">
                <div className="bg-slate-950 border border-slate-800 p-2 rounded-lg shadow-xl text-[10px]">
                  <p className="font-semibold text-slate-200 truncate">{prop.name}</p>
                  <p className="text-slate-400 font-mono text-[9px] mt-0.5">{prop.type} • {prop.city}</p>
                  <p className="text-cyan-400 font-bold mt-1">₹{(prop.price / 10000000).toFixed(2)} Cr</p>
                </div>
                <div className="w-2 h-2 bg-slate-950 border-r border-b border-slate-800 transform rotate-45 mx-auto -mt-1"></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MAP HUD OVERLAY CONTROLS */}

      {/* Top Left Compass Status */}
      <div className="absolute top-4 left-4 p-2 rounded-xl bg-slate-950/80 border border-slate-800 backdrop-blur-sm text-xs font-mono flex items-center gap-2.5 text-slate-300">
        <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '20s' }} />
        <div>
          <p className="text-[10px] font-semibold text-white">OpenStreetMap Live</p>
          <p className="text-[9px] text-slate-400">Layer: Mapbox Dark Pro</p>
        </div>
      </div>

      {/* Top Right Lat/Lng Hud */}
      <div className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950/80 border border-slate-800 backdrop-blur-sm text-[9px] font-mono text-slate-400 flex flex-col items-end">
        <p className="text-white font-semibold">COORDINATES FEED</p>
        {selectedProperty ? (
          <>
            <p>LAT: {getCoordinatesForProperty(selectedProperty).lat}</p>
            <p>LNG: {getCoordinatesForProperty(selectedProperty).lng}</p>
            <p className="text-cyan-400 truncate max-w-[120px] mt-0.5">{selectedProperty.code}</p>
          </>
        ) : (
          <>
            <p>LAT: {mapCenter.lat.toFixed(4)}</p>
            <p>LNG: {mapCenter.lng.toFixed(4)}</p>
            <p className="text-slate-500 mt-0.5">Select pin...</p>
          </>
        )}
      </div>

      {/* Zoom / Layer controls */}
      <div className="absolute bottom-4 right-4 flex flex-col gap-1.5">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Center Map Focus Summary Bar */}
      <div className="absolute bottom-4 left-4 p-2.5 rounded-xl bg-slate-950/90 border border-slate-800 backdrop-blur-sm max-w-xs text-xs flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-cyan-950 flex items-center justify-center">
          <Navigation className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">MAP CENTER</p>
          <p className="font-semibold text-slate-200 truncate">{mapCenter.name}</p>
        </div>
      </div>
    </div>
  );
}
