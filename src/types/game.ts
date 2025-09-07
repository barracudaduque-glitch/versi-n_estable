export interface Position {
  x: number;
  y: number;
}

export interface Enemy {
  id: string;
  position: Position;
  health: number;
  maxHealth: number;
  speed: number;
  type: 'zombie' | 'runner' | 'tank' | 'boss';
  size: number;
  isHit: boolean;
  lastAttackTime?: number;
  projectiles?: Projectile[];
}

export interface Projectile {
  id: string;
  position: Position;
  velocity: Position;
  damage: number;
  size: number;
}

export interface Bullet {
  id: string;
  position: Position;
  velocity: Position;
  damage: number;
  range: number;
  distanceTraveled: number;
  weaponType: string;
  piercing?: boolean;
}

export interface Weapon {
  id: string;
  name: string;
  damage: number;
  maxAmmo: number;
  reloadTime: number;
  fireRate: number;
  range: number;
  bulletSpeed: number;
  color: string;
  icon: string;
}

export interface WeaponDrop {
  id: string;
  position: Position;
  weapon: Weapon;
  timeLeft: number;
}

export interface AmmoDrop {
  id: string;
  position: Position;
  ammoAmount: number;
  timeLeft: number;
}

export interface HealthDrop {
  id: string;
  position: Position;
  healAmount: number;
  timeLeft: number;
}

export interface Player {
  position: Position;
  health: number;
  maxHealth: number;
  ammo: number;
  maxAmmo: number;
  isReloading: boolean;
  kills: number;
  score: number;
  currentWeapon: Weapon;
  lastShotTime: number;
  meleeCharges: number;
  maxMeleeCharges: number;
  lastMeleeChargeTime: number;
}

export interface GameState {
  player: Player;
  enemies: Enemy[];
  bullets: Bullet[];
  projectiles: Projectile[];
  weaponDrops: WeaponDrop[];
  ammoDrops: AmmoDrop[];
  healthDrops: HealthDrop[];
  wave: number;
  gameStatus: 'menu' | 'playing' | 'paused' | 'gameOver';
  keys: { [key: string]: boolean };
  mousePosition: Position;
  isMeleeAttacking: boolean;
  lastMeleeTime: number;
  lastShotTime: number;
  isBossWave: boolean;
  damageIndicators: DamageIndicator[];
  waveStartTime?: number;
  playerScreenShake?: boolean;
  playerKnockback?: {
    velocity: Position;
    timeLeft: number;
  };
  enemyKnockbacks: {
    [enemyId: string]: {
      velocity: Position;
      timeLeft: number;
      intensity: number;
    };
  };
}

export interface DamageIndicator {
  id: string;
  position: Position;
  damage: number;
  timeLeft: number;
  velocity: Position;
}