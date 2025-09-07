import React from 'react';
import { Play, Target, Crosshair, Skull, Zap } from 'lucide-react';

interface GameMenuProps {
  onStartGame: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({ onStartGame }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-black via-red-950 to-black text-white font-mono">
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Skull className="w-16 h-16 text-red-600 mr-4 animate-pulse" />
          <h1 className="text-7xl font-black bg-gradient-to-r from-red-600 via-orange-500 to-red-600 bg-clip-text text-transparent tracking-wider animate-pulse">
            JUDIOS OUT
          </h1>
          <Skull className="w-16 h-16 text-red-600 ml-4 animate-pulse" />
        </div>
        <p className="text-red-400 text-xl max-w-lg font-black tracking-wide animate-pulse">
          EXTERMINA HORDAS INFINITAS DE ENEMIGOS. CADA OLEADA ES MÁS BRUTAL.
        </p>
      </div>

      <div className="bg-black/80 backdrop-blur-sm rounded-xl p-8 border-2 border-red-600 mb-8 shadow-2xl shadow-red-600/50">
        <h3 className="text-2xl font-black mb-6 flex items-center tracking-wider">
          <Zap className="w-8 h-8 text-red-500 mr-3 animate-bounce" />
          CONTROLES DE EXTERMINIO
        </h3>
        <div className="space-y-3 text-red-300 font-black">
          <div><kbd className="bg-red-800 px-3 py-2 rounded font-black border border-red-600">WASD</kbd> - MOVIMIENTO</div>
          <div><kbd className="bg-red-800 px-3 py-2 rounded font-black border border-red-600">MOUSE</kbd> - APUNTAR</div>
          <div><kbd className="bg-red-800 px-3 py-2 rounded font-black border border-red-600">CLICK</kbd> - DISPARAR</div>
          <div><kbd className="bg-red-800 px-3 py-2 rounded font-black border border-red-600">SHIFT</kbd> - ATAQUE EXPLOSIVO</div>
          <div><kbd className="bg-red-800 px-3 py-2 rounded font-black border border-red-600">1-5</kbd> - CAMBIAR ARMAS</div>
          <div className="text-yellow-500 text-lg font-black animate-pulse">💀 RECOGE MUNICIÓN DE CADÁVERES</div>
        </div>
      </div>

      <button
        onClick={onStartGame}
        className="flex items-center gap-4 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 px-12 py-6 rounded-xl font-black text-2xl transition-all duration-200 hover:scale-110 shadow-2xl shadow-red-600/50 hover:shadow-red-500/70 border-2 border-red-500 tracking-wider animate-pulse"
      >
        <Play className="w-8 h-8 animate-bounce" />
        COMENZAR EXTERMINIO
      </button>

      <div className="mt-8 text-center">
        <p className="text-red-500 text-lg font-black tracking-wider animate-pulse">
          SOBREVIVE Y ESTABLECE UN NUEVO RÉCORD DE EXTERMINIO
        </p>
      </div>
    </div>
  );
};