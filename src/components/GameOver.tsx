import React from 'react';
import { RotateCcw, Trophy, Target, Zap, Skull } from 'lucide-react';
import { GameState } from '../types/game';

interface GameOverProps {
  gameState: GameState;
  onRestart: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ gameState, onRestart }) => {
  const { player, wave } = gameState;

  return (
    <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-black via-red-950 to-black text-white font-mono">
      <div className="bg-black/90 backdrop-blur-sm rounded-2xl p-10 border-4 border-red-600 max-w-lg w-full mx-4 shadow-2xl shadow-red-600/70">
        <div className="text-center mb-6">
          <Skull className="w-20 h-20 text-red-600 mx-auto mb-4 animate-bounce" />
          <h1 className="text-5xl font-black text-red-500 mb-4 tracking-wider animate-pulse">EXTERMINIO FALLIDO</h1>
          <p className="text-red-400 text-xl font-black tracking-wide">LAS HORDAS TE HAN SUPERADO</p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between bg-red-950/50 rounded-lg p-4 border border-red-700">
            <div className="flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500 animate-pulse" />
              <span className="text-red-300 font-black tracking-wider">PUNTUACIÓN FINAL</span>
            </div>
            <span className="font-black text-yellow-500 text-xl tracking-wider">
              {player.score.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between bg-red-950/50 rounded-lg p-4 border border-red-700">
            <div className="flex items-center gap-2">
              <Skull className="w-6 h-6 text-red-500 animate-pulse" />
              <span className="text-red-300 font-black tracking-wider">ENEMIGOS EXTERMINADOS</span>
            </div>
            <span className="font-black text-red-500 text-xl tracking-wider">{player.kills}</span>
          </div>

          <div className="flex items-center justify-between bg-red-950/50 rounded-lg p-4 border border-red-700">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-blue-500 animate-pulse" />
              <span className="text-red-300 font-black tracking-wider">OLEADAS COMPLETADAS</span>
            </div>
            <span className="font-black text-blue-500 text-xl tracking-wider">{wave - 1}</span>
          </div>
        </div>

        <button
          onClick={onRestart}
          className="w-full flex items-center justify-center gap-4 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 px-8 py-4 rounded-xl font-black text-xl transition-all duration-200 hover:scale-110 shadow-2xl shadow-red-600/50 border-2 border-red-500 tracking-wider animate-pulse"
        >
          <RotateCcw className="w-6 h-6 animate-spin" />
          REINICIAR EXTERMINIO
        </button>

        <div className="mt-4 text-center">
          <p className="text-red-500 text-lg font-black tracking-wider animate-pulse">
            ¿PUEDES EXTERMINAR MÁS EN LA PRÓXIMA MISIÓN?
          </p>
        </div>
      </div>
    </div>
  );
};