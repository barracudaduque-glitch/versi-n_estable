import React from 'react';
import { GameState } from '../types/game';
import { Heart, Zap, Award, Skull } from 'lucide-react';

interface HUDProps {
  gameState: GameState;
}

export const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const { player, wave, enemies } = gameState;
  const healthPercent = (player.health / player.maxHealth) * 100;
  const ammoPercent = (player.ammo / player.maxAmmo) * 100;
  const isBoss = gameState.isBossWave;

  return (
    <div className="absolute inset-0 pointer-events-none font-mono">
      {/* DOOM-style HUD - Bottom bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-gray-900 to-transparent h-28 flex items-center justify-between px-12">
        
        {/* Left side - Health */}
        <div className="flex items-center gap-4">
          <div className="text-7xl font-black text-red-500">
            {player.health}
          </div>
          <div>
            <div className="text-red-400 text-base font-bold">HEALTH</div>
            <div className="w-40 h-4 bg-gray-800 border border-gray-600">
              <div 
                className={`h-full transition-all duration-300 ${healthPercent <= 25 ? 'bg-red-600 animate-pulse' : 'bg-green-600'}`}
                style={{ width: `${healthPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center - Face/Status */}
        <div className="flex flex-col items-center">
          <div className="text-5xl mb-1">
            {player.health <= 25 ? '💀' : player.health <= 75 ? '👹' : '👺'}
          </div>
          <div className="text-white text-sm font-bold">
            WAVE {wave}
          </div>
        </div>

        {/* Right side - Ammo and Weapon */}
        <div className="flex items-center gap-4">
          <div>
            <div className="text-yellow-400 text-base font-bold text-right">AMMO</div>
            <div className="w-40 h-4 bg-gray-800 border border-gray-600">
              <div 
                className={`h-full transition-all duration-300 ${player.ammo <= 5 ? 'bg-yellow-600 animate-pulse' : 'bg-blue-600'}`}
                style={{ width: `${ammoPercent}%` }}
              />
            </div>
          </div>
          <div className="text-7xl font-black text-blue-500">
            {player.ammo}
          </div>
        </div>
      </div>

      {/* Top bar - Score and kills */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-black via-gray-900 to-transparent h-16 flex items-center justify-between px-8">
        <div className="flex items-center gap-8">
          <div>
            <span className="text-yellow-400 text-sm font-bold">SCORE: </span>
            <span className="text-white text-lg font-black">{player.score.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-red-400 text-sm font-bold">KILLS: </span>
            <span className="text-white text-lg font-black">{player.kills}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-2xl">{player.currentWeapon.icon}</div>
          <div className="text-white font-bold">{player.currentWeapon.name}</div>
        </div>
      </div>

      {/* Melee charge indicator - minimal */}
      <div className="absolute top-20 right-8">
        {gameState.player.meleeCharges === 0 && (
          <div className="mb-2">
            <div className="text-red-400 text-xs font-bold mb-1">RECARGANDO</div>
            <div className="w-16 h-2 bg-gray-800 border border-red-600">
              <div 
                className="h-full bg-red-600 transition-all duration-100"
                style={{ 
                  width: `${Math.min(100, ((Date.now() - gameState.player.lastMeleeChargeTime) / 10000) * 100)}%` 
                }}
              />
            </div>
            <div className="text-red-400 text-xs font-bold mt-1">
              {Math.max(0, 10 - Math.floor((Date.now() - gameState.player.lastMeleeChargeTime) / 1000))}s
            </div>
          </div>
        )}
        <div className="flex gap-1">
          {Array.from({ length: player.maxMeleeCharges }, (_, i) => (
            <div
              key={i}
              className={`w-4 h-4 ${
                i < player.meleeCharges
                  ? 'bg-red-600 animate-pulse'
                  : 'bg-gray-800'
              }`}
            />
          ))}
        </div>
        <div className="text-red-400 text-xs font-bold mt-1">EXPLOSIVE</div>
      </div>

      {/* Low health warning - screen edge */}
      {player.health <= 25 && (
        <div className="absolute inset-0 border-4 border-red-600 animate-pulse pointer-events-none" />
      )}
      
      {/* Boss warning */}
      {isBoss && (
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="text-center">
            <div className="text-red-500 font-black text-6xl mb-2 animate-pulse">ISRAEL APPEARS</div>
            <div className="text-red-400 text-xl font-bold">DEFEAT FOR HEALTH PACKS</div>
          </div>
        </div>
      )}
    </div>
  );
};