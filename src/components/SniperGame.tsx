import React, { useEffect, useCallback } from 'react';
import { useGameState } from '../hooks/useGameState';
import { useGameLoop } from '../hooks/useGameLoop';
import { getWeaponByNumber, WEAPONS } from '../utils/gameUtils';
import { GameCanvas } from './GameCanvas';
import { HUD } from './HUD';
import { GameMenu } from './GameMenu';
import { GameOver } from './GameOver';

const GAME_WIDTH = 1200;
const GAME_HEIGHT = 800;
const RELOAD_TIME = 800; // 0.8 seconds

export const SniperGame: React.FC = () => {
  const {
    gameState,
    updateGameState,
    spawnEnemy,
    createBullet,
    startGame,
    pauseGame,
    gameOver,
    gameLoopRef,
  } = useGameState();

  useGameLoop({
    gameState,
    updateGameState,
    spawnEnemy,
    gameOver,
    gameLoopRef,
  });

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.gameStatus === 'playing') {
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          // Melee attack
          const now = Date.now();
         if (gameState.player.meleeCharges > 0 && now - gameState.lastMeleeTime > 400) {
            updateGameState({ 
              isMeleeAttacking: true,
              lastMeleeTime: now,
              player: {
                ...gameState.player,
                meleeCharges: gameState.player.meleeCharges - 1
              }
            });
            
            // End melee attack after 300ms
            setTimeout(() => {
              updateGameState({ isMeleeAttacking: false });
           }, 400); // Increased duration for better visibility
          }
        }
        
        updateGameState({
          keys: { ...gameState.keys, [e.code]: true }
        });
        
        // Weapon switching with number keys
        if (e.code >= 'Digit1' && e.code <= 'Digit5') {
          const weaponNumber = parseInt(e.code.replace('Digit', ''));
          const weapon = getWeaponByNumber(weaponNumber);
          if (weapon) {
            updateGameState({
              player: {
                ...gameState.player,
                currentWeapon: weapon,
                ammo: weapon.maxAmmo,
                maxAmmo: weapon.maxAmmo,
                isReloading: false,
              }
            });
          }
        }
      }
      
      if (e.code === 'Escape') {
        pauseGame();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      updateGameState({
        keys: { ...gameState.keys, [e.code]: false }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, updateGameState, pauseGame]);

  // Handle mouse events
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    updateGameState({
      mousePosition: { x, y }
    });
  }, [updateGameState]);

  const handleShoot = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (gameState.gameStatus !== 'playing') return;
    if (gameState.player.ammo <= 0 || gameState.player.isReloading) return;
    
    // Check fire rate
    const now = Date.now();
    if (now - gameState.player.lastShotTime < gameState.player.currentWeapon.fireRate) return;
    
    // In first person, always shoot towards mouse position
    const targetX = gameState.mousePosition.x;
    const targetY = gameState.mousePosition.y;
    
    const bullets = createBullet(
      gameState.player.position,
      { x: targetX, y: targetY }
    );
    
    // Play weapon sound
    // Special weapon effects
    let ammoUsed = 1;
    if (gameState.player.currentWeapon.id === 'machinegun') {
      ammoUsed = 2; // Machine gun uses 2 ammo per shot
    }
    
    updateGameState({
      bullets: [...gameState.bullets, ...bullets],
      player: {
        ...gameState.player,
        ammo: gameState.player.ammo - ammoUsed,
        lastShotTime: now,
      },
      lastShotTime: Date.now(),
    });
  }, [gameState, createBullet, updateGameState]);

  const renderGameContent = () => {
    switch (gameState.gameStatus) {
      case 'menu':
        return <GameMenu onStartGame={startGame} />;
      
      case 'gameOver':
        return <GameOver gameState={gameState} onRestart={startGame} />;
      
      case 'playing':
      case 'paused':
        return (
          <div className="relative">
            <GameCanvas 
              gameState={gameState} 
              width={GAME_WIDTH} 
              height={GAME_HEIGHT} 
            />
            <HUD gameState={gameState} />
            {gameState.gameStatus === 'paused' && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-600">
                  <h2 className="text-2xl font-bold text-white mb-4">JUEGO PAUSADO</h2>
                  <p className="text-slate-300">Presiona ESC para continuar</p>
                </div>
              </div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900 p-4">
      <div 
        className="relative cursor-crosshair"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        onMouseMove={handleMouseMove}
        onClick={handleShoot}
      >
        {renderGameContent()}
      </div>
    </div>
  );
};