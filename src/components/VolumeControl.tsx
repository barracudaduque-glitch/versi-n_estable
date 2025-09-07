import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface VolumeControlProps {
  onVolumeChange: (volume: number) => void;
  initialVolume?: number;
}

export const VolumeControl: React.FC<VolumeControlProps> = ({ 
  onVolumeChange, 
  initialVolume = 0.3 
}) => {
  const [volume, setVolume] = useState(initialVolume);
  const [isMuted, setIsMuted] = useState(false);
  const [previousVolume, setPreviousVolume] = useState(initialVolume);

  useEffect(() => {
    onVolumeChange(isMuted ? 0 : volume);
  }, [volume, isMuted, onVolumeChange]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume > 0 && isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      setVolume(previousVolume);
    } else {
      setPreviousVolume(volume);
      setIsMuted(true);
    }
  };

  return (
    <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-sm rounded-md p-2 border border-red-600/50 shadow-md">
      <div className="flex items-center gap-2">
        <button
          onClick={toggleMute}
          className="text-red-400 hover:text-red-300 transition-colors opacity-70 hover:opacity-100"
          title={isMuted ? "Activar sonido" : "Silenciar"}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        
        <div className="flex items-center gap-1">
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-16 h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer slider opacity-70 hover:opacity-100"
            style={{
              background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${(isMuted ? 0 : volume) * 100}%, #374151 ${(isMuted ? 0 : volume) * 100}%, #374151 100%)`
            }}
          />
          <span className="text-red-400 text-xs font-mono min-w-[2ch] opacity-70">
            {Math.round((isMuted ? 0 : volume) * 100)}
          </span>
        </div>
      </div>
      
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 12px;
          width: 12px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          border: 1px solid #7f1d1d;
          box-shadow: 0 0 4px rgba(220, 38, 38, 0.3);
        }
        
        .slider::-moz-range-thumb {
          height: 12px;
          width: 12px;
          border-radius: 50%;
          background: #dc2626;
          cursor: pointer;
          border: 1px solid #7f1d1d;
          box-shadow: 0 0 4px rgba(220, 38, 38, 0.3);
        }
      `}</style>
    </div>
  );
};