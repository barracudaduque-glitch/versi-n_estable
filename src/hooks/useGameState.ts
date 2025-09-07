import { useState, useCallback, useRef } from 'react';
import { GameState, Enemy, Bullet, Position } from '../types/game';
import { generateEnemyId, generateBulletId, WEAPONS } from '../utils/gameUtils';

const INITIAL_PLAYER = {
  position: { x: 600, y: 400 },
  health: 100,
  maxHealth: 100,
  ammo: 12,
  maxAmmo: 12,
  isReloading: false,
  kills: 0,
  score: 0,
  currentWeapon: WEAPONS.pistol,
  lastShotTime: 0,
  meleeCharges: 1,
  maxMeleeCharges: 1,
  lastMeleeChargeTime: 0,
};

const INITIAL_STATE: GameState = {
  player: INITIAL_PLAYER,
  enemies: [],
  bullets: [],
  projectiles: [],
  weaponDrops: [],
  ammoDrops: [],
  healthDrops: [],
  wave: 1,
  gameStatus: 'menu',
  keys: {},
  mousePosition: { x: 600, y: 400 },
  isMeleeAttacking: false,
  lastMeleeTime: 0,
  lastShotTime: 0,
  isBossWave: false,
  damageIndicators: [],
  waveStartTime: undefined,
  playerScreenShake: false,
  playerKnockback: undefined,
  enemyKnockbacks: {},
};

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const gameLoopRef = useRef<number>();

  const updateGameState = useCallback((updates: Partial<GameState>) => {
    setGameState(prevState => ({ ...prevState, ...updates }));
  }, []);

  const spawnEnemy = useCallback((type: Enemy['type'], position?: Position): Enemy => {
    const gameArea = { width: 800, height: 600 };
    const spawnPosition = position || {
      x: Math.random() < 0.5 ? -50 : gameArea.width + 50,
      y: Math.random() * gameArea.height,
    };

    const enemyConfig = {
      zombie: { health: 40, speed: 1.0, size: 25 },
      runner: { health: 25, speed: 2.8, size: 20 },
      tank: { health: 120, speed: 0.6, size: 35 },
      boss: { health: 800, speed: 0.4, size: 60 },
    };

    const config = enemyConfig[type];
    
    return {
      id: generateEnemyId(),
      position: spawnPosition,
      health: config.health,
      maxHealth: config.health,
      speed: config.speed,
      type,
      size: config.size,
      isHit: false,
      lastAttackTime: 0,
      projectiles: [],
    };
  }, []);

  const createBullet = useCallback((startPos: Position, targetPos: Position): Bullet => {
    const dx = targetPos.x - startPos.x;
    const dy = targetPos.y - startPos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const weapon = gameState.player.currentWeapon;
    
    // Special weapon abilities
    const bullets: Bullet[] = [];
    
    if (weapon.id === 'shotgun') {
      // Shotgun fires 3 pellets in a spread
      for (let i = 0; i < 5; i++) { // Increased pellets from 3 to 5
        const spreadAngle = (i - 1) * 0.3; // -0.3, 0, 0.3 radians spread
        const angle = Math.atan2(dy, dx) + spreadAngle;
        bullets.push({
          id: generateBulletId(),
          position: { ...startPos },
          velocity: {
            x: Math.cos(angle) * weapon.bulletSpeed,
            y: Math.sin(angle) * weapon.bulletSpeed,
          },
          damage: weapon.damage, // Full damage per pellet now
          range: weapon.range,
          distanceTraveled: 0,
          weaponType: weapon.id,
        });
      }
    } else if (weapon.id === 'sniper') {
      // Sniper rifle pierces through enemies
      bullets.push({
        id: generateBulletId(),
        position: { ...startPos },
        velocity: {
          x: (dx / distance) * weapon.bulletSpeed,
          y: (dy / distance) * weapon.bulletSpeed,
        },
        damage: weapon.damage,
        range: weapon.range,
        distanceTraveled: 0,
        weaponType: weapon.id,
        piercing: true, // Special property for sniper
      });
    } else {
      // Normal single bullet
      bullets.push({
        id: generateBulletId(),
        position: { ...startPos },
        velocity: {
          x: (dx / distance) * weapon.bulletSpeed,
          y: (dy / distance) * weapon.bulletSpeed,
        },
        damage: weapon.damage,
        range: weapon.range,
        distanceTraveled: 0,
        weaponType: weapon.id,
      });
    }

    return bullets;
  }, [gameState.player.currentWeapon]);

  const startGame = useCallback(() => {
    setGameState(prevState => ({
      ...INITIAL_STATE,
      gameStatus: 'playing',
    }));
  }, []);

  const pauseGame = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      gameStatus: prevState.gameStatus === 'playing' ? 'paused' : 'playing',
    }));
  }, []);

  const gameOver = useCallback(() => {
    setGameState(prevState => ({
      ...prevState,
      gameStatus: 'gameOver',
    }));
    if (gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
    }
  }, []);

  return {
    gameState,
    updateGameState,
    spawnEnemy,
    createBullet,
    startGame,
    pauseGame,
    gameOver,
    gameLoopRef,
  };
};