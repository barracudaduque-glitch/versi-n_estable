import { Position, Enemy, Bullet } from '../types/game';
import type { Weapon, WeaponDrop } from '../types/game';

let enemyIdCounter = 0;
let bulletIdCounter = 0;
let weaponDropIdCounter = 0;
let ammoDropIdCounter = 0;
let projectileIdCounter = 0;
let healthDropIdCounter = 0;
let damageIndicatorIdCounter = 0;

export const generateEnemyId = (): string => `enemy_${++enemyIdCounter}`;
export const generateBulletId = (): string => `bullet_${++bulletIdCounter}`;
export const generateWeaponDropId = (): string => `weaponDrop_${++weaponDropIdCounter}`;
export const generateAmmoDropId = (): string => `ammoDrop_${++ammoDropIdCounter}`;
export const generateProjectileId = (): string => `projectile_${++projectileIdCounter}`;
export const generateHealthDropId = (): string => `healthDrop_${++healthDropIdCounter}`;
export const generateDamageIndicatorId = (): string => `damageIndicator_${++damageIndicatorIdCounter}`;

export const WEAPONS: { [key: string]: Weapon } = {
  pistol: {
    id: 'pistol',
    name: 'Pistola',
    damage: 35, // Increased from 25
    maxAmmo: 12,
    reloadTime: 800,
    fireRate: 250, // Faster fire rate
    range: 500, // Shorter range
    bulletSpeed: 12,
    color: '#fbbf24',
    icon: '🔫',
  },
  rifle: {
    id: 'rifle',
    name: 'Rifle de Asalto',
    damage: 45, // Increased from 40
    maxAmmo: 30,
    reloadTime: 1200,
    fireRate: 120, // Faster fire rate
    range: 700, // Reduced range
    bulletSpeed: 18,
    color: '#ef4444',
    icon: '⚡',
  },
  sniper: {
    id: 'sniper',
    name: 'Rifle de Francotirador',
    damage: 200, // Increased from 180
    maxAmmo: 6, // Reduced ammo
    reloadTime: 2000,
    fireRate: 800, // Slower fire rate
    range: 1200,
    bulletSpeed: 25,
    color: '#8b5cf6',
    icon: '🎯',
  },
  shotgun: {
    id: 'shotgun',
    name: 'Escopeta',
    damage: 60, // Reduced per pellet
    maxAmmo: 8,
    reloadTime: 1500,
    fireRate: 500, // Faster fire rate
    range: 300, // Shorter range
    bulletSpeed: 15,
    color: '#f97316',
    icon: '💥',
  },
  machinegun: {
    id: 'machinegun',
    name: 'Ametralladora',
    damage: 25, // Reduced from 30
    maxAmmo: 100,
    reloadTime: 3000,
    fireRate: 60, // Faster fire rate
    range: 600, // Reduced range
    bulletSpeed: 16,
    color: '#10b981',
    icon: '🔥',
  }
};

export const calculateDistance = (pos1: Position, pos2: Position): number => {
  const dx = pos2.x - pos1.x;
  const dy = pos2.y - pos1.y;
  return Math.sqrt(dx * dx + dy * dy);
};

export const checkCollision = (pos1: Position, size1: number, pos2: Position, size2: number): boolean => {
  const distance = calculateDistance(pos1, pos2);
  return distance < (size1 + size2) / 2;
};

export const moveTowards = (from: Position, to: Position, speed: number): Position => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  if (distance === 0) return from;
  
  return {
    x: from.x + (dx / distance) * speed,
    y: from.y + (dy / distance) * speed,
  };
};

export const isPositionInBounds = (position: Position, bounds: { width: number; height: number }): boolean => {
  return position.x >= 0 && position.x <= bounds.width && position.y >= 0 && position.y <= bounds.height;
};

export const clampPosition = (position: Position, bounds: { width: number; height: number }): Position => {
  return {
    x: Math.max(30, Math.min(bounds.width - 30, position.x)),
    y: Math.max(30, Math.min(bounds.height - 30, position.y)),
  };
};

export const getEnemyColor = (type: Enemy['type']): string => {
  switch (type) {
    case 'zombie': return '#000000';
    case 'runner': return '#d97706';
    case 'tank': return '#a78bfa';
    case 'boss': return '#dc2626';
    default: return '#64748b';
  }
};

export const getWaveEnemyCount = (wave: number): number => {
  // Progresión aún más agresiva de enemigos
  const baseCount = 8; // Aumentado de 6 a 8
  const waveMultiplier = Math.floor(wave * 2.2); // Aumentado de 1.8 a 2.2
  const exponentialBonus = Math.floor(Math.pow(wave, 1.4)); // Aumentado de 1.3 a 1.4
  
  return Math.min(baseCount + waveMultiplier + exponentialBonus, 50); // Aumentado de 45 a 50
};

export const isBossWave = (wave: number): boolean => {
  // Boss waves aún más frecuentes
  if (wave <= 3) return wave % 6 === 0; // Reducido de 8 a 6
  if (wave <= 12) return wave % 5 === 0; // Reducido de 6 a 5
  return wave % 3 === 0; // Boss cada 3 oleadas después de wave 12
};

export const getRandomEnemyType = (wave: number): Enemy['type'] => {
  const rand = Math.random();
  
  // Dificultad progresiva aún más agresiva
  if (wave <= 2) {
    return rand < 0.8 ? 'zombie' : 'runner'; // Más runners temprano
  } else if (wave <= 4) {
    if (rand < 0.5) return 'zombie'; // Reducido de 0.6 a 0.5
    if (rand < 0.85) return 'runner'; // Reducido de 0.9 a 0.85
    return 'tank';
  } else if (wave <= 8) {
    if (rand < 0.25) return 'zombie'; // Reducido de 0.3 a 0.25
    if (rand < 0.65) return 'runner'; // Reducido de 0.7 a 0.65
    return 'tank';
  } else if (wave <= 15) {
    if (rand < 0.1) return 'zombie'; // Reducido de 0.15 a 0.1
    if (rand < 0.45) return 'runner'; // Reducido de 0.55 a 0.45
    return 'tank';
  } else {
    // Oleadas extremas: aún más tanks
    if (rand < 0.05) return 'zombie'; // Reducido de 0.1 a 0.05
    if (rand < 0.3) return 'runner'; // Reducido de 0.4 a 0.3
    return 'tank';
  }
};

// Nuevas funciones para escalado de dificultad
export const getEnemyHealthMultiplier = (wave: number): number => {
  // Salud de enemigos aumenta más agresivamente
  const baseMultiplier = 1.0;
  const waveBonus = Math.floor(wave / 2) * 0.2; // +20% cada 2 oleadas (era 15% cada 3)
  const lateGameBonus = wave > 8 ? (wave - 8) * 0.12 : 0; // +12% por oleada después de 8 (era 10% después de 10)
  
  return Math.min(baseMultiplier + waveBonus + lateGameBonus, 4.0); // Máximo 400% salud (era 350%)
};

export const getEnemySpeedMultiplier = (wave: number): number => {
  // Velocidad aumenta más rápidamente
  const baseMultiplier = 1.0;
  const waveBonus = Math.floor(wave / 4) * 0.12; // +12% cada 4 oleadas (era 10% cada 5)
  const lateGameBonus = wave > 12 ? (wave - 12) * 0.06 : 0; // +6% por oleada después de 12 (era 5% después de 15)
  
  return Math.min(baseMultiplier + waveBonus + lateGameBonus, 2.3); // Máximo 230% velocidad (era 200%)
};

export const getBossHealthMultiplier = (wave: number): number => {
  // Boss se vuelve aún más resistente
  const baseMultiplier = 1.0;
  const bossWaveNumber = Math.floor(wave / 3); // Número de boss wave (era /4)
  const healthBonus = bossWaveNumber * 0.6; // +60% por cada boss anterior (era 50%)
  
  return Math.min(baseMultiplier + healthBonus, 6.0); // Máximo 600% salud (era 500%)
};

export const getProjectileCountMultiplier = (wave: number): number => {
  // Boss dispara aún más proyectiles
  if (wave <= 6) return 1.2; // Aumentado de 1 a 1.2
  if (wave <= 12) return 1.8; // Aumentado de 1.5 a 1.8
  return 2.5; // Aumentado de 2.0 a 2.5 proyectiles en oleadas extremas
};

export const shouldDropWeapon = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.05,  // 5%
    runner: 0.08,  // 8%
    tank: 0.15     // 15%
  };
  return Math.random() < dropChances[enemyType];
};

export const shouldDropAmmo = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.85,  // 85% (aumentado)
    runner: 0.90,  // 90% (aumentado)
    tank: 0.95     // 95% (aumentado)
  };
  return Math.random() < dropChances[enemyType];
};

export const shouldDropHealth = (enemyType: Enemy['type']): boolean => {
  const dropChances = {
    zombie: 0.55,  // 55% (aumentado)
    runner: 0.65,  // 65% (aumentado)
    tank: 0.75     // 75% (aumentado)
  };
  return Math.random() < dropChances[enemyType];
};

export const getHealthAmount = (enemyType: Enemy['type']): number => {
  const healthAmounts = {
    zombie: Math.floor(Math.random() * 30) + 30,   // 30-59 HP (aumentado)
    runner: Math.floor(Math.random() * 35) + 40,   // 40-74 HP (aumentado)
    tank: Math.floor(Math.random() * 45) + 55      // 55-99 HP (aumentado)
  };
  return healthAmounts[enemyType];
};

export const getAmmoAmount = (enemyType: Enemy['type']): number => {
  const ammoAmounts = {
    zombie: Math.floor(Math.random() * 30) + 40,   // 40-69 balas (aumentado)
    runner: Math.floor(Math.random() * 40) + 50,   // 50-89 balas (aumentado)
    tank: Math.floor(Math.random() * 60) + 80      // 80-139 balas (aumentado)
  };
  return ammoAmounts[enemyType];
};

export const getRandomWeapon = (wave: number): Weapon => {
  const availableWeapons = ['pistol', 'rifle'];
  
  if (wave >= 3) availableWeapons.push('shotgun');
  if (wave >= 5) availableWeapons.push('sniper');
  if (wave >= 8) availableWeapons.push('machinegun');
  
  const randomWeaponId = availableWeapons[Math.floor(Math.random() * availableWeapons.length)];
  return WEAPONS[randomWeaponId];
};

export const getWeaponByNumber = (num: number): Weapon | null => {
  const weaponKeys = Object.keys(WEAPONS);
  const weaponKey = weaponKeys[num - 1];
  return weaponKey ? WEAPONS[weaponKey] : null;
};