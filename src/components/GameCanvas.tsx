import React, { useRef, useEffect } from 'react';
import { GameState } from '../types/game';
import { getEnemyColor, WEAPONS } from '../utils/gameUtils';

interface GameCanvasProps {
  gameState: GameState;
  width: number;
  height: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, width, height }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Screen shake effect
    let shakeX = 0;
    let shakeY = 0;
    if (gameState.playerScreenShake) {
      shakeX = (Math.random() - 0.5) * 12;
      shakeY = (Math.random() - 0.5) * 12;
      ctx.translate(shakeX, shakeY);
    }

    // Clear and enhanced background
    ctx.clearRect(0, 0, width, height);
    
    // Professional DOOM-style background with depth
    const bgGradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height));
    bgGradient.addColorStop(0, '#1a0f0a');
    bgGradient.addColorStop(0.6, '#0f0a08');
    bgGradient.addColorStop(1, '#050505');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Enhanced floor texture with perspective
    ctx.fillStyle = '#2a1a0f';
    for (let i = 0; i < width; i += 60) {
      for (let j = height - 40; j < height; j += 20) {
        ctx.fillRect(i, j, 30, 10);
        ctx.fillRect(i + 30, j + 10, 30, 10);
      }
    }

    // Wall shadows for depth
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, 20, height);
    ctx.fillRect(width - 20, 0, 20, height);
    ctx.fillRect(0, 0, width, 20);
    ctx.fillRect(0, height - 20, width, 20);

    // Enhanced bullets with professional particle effects
    gameState.bullets.forEach(bullet => {
      const weapon = WEAPONS[bullet.weaponType] || WEAPONS.pistol;
      
      // Professional bullet trail with glow
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(
        bullet.position.x - bullet.velocity.x * 2,
        bullet.position.y - bullet.velocity.y * 2
      );
      ctx.lineTo(bullet.position.x, bullet.position.y);
      ctx.stroke();
      ctx.restore();
      
      // Main bullet trail
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(
        bullet.position.x - bullet.velocity.x * 1.8,
        bullet.position.y - bullet.velocity.y * 1.8
      );
      ctx.lineTo(bullet.position.x, bullet.position.y);
      ctx.stroke();

      // Enhanced bullet core with professional glow
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.arc(bullet.position.x, bullet.position.y, 8, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Bright bullet core
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.arc(bullet.position.x, bullet.position.y, 4, 0, 2 * Math.PI);
      ctx.fill();
      
      // Inner bright core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bullet.position.x, bullet.position.y, 2, 0, 2 * Math.PI);
      ctx.fill();
    });

    // PROFESSIONAL PLAYER CHARACTER - DOOM MARINE
    const player = gameState.player;
    const healthPercent = player.health / player.maxHealth;
    
    // Enhanced player shadow with blur
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(player.position.x, player.position.y + 40, 25, 10, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();

    // Modern tactical armor colors based on health
    let armorColor = '#1a2f1a'; // Dark tactical green
    let armorAccent = '#2d4a2d';
    let armorHighlight = '#3d5a3d';
    if (healthPercent < 0.75) {
      armorColor = '#2f2a1a'; // Tactical tan
      armorAccent = '#4a3d2d';
      armorHighlight = '#5a4d3d';
    }
    if (healthPercent < 0.5) {
      armorColor = '#2f1a1a'; // Combat red
      armorAccent = '#4a2d2d';
      armorHighlight = '#5a3d3d';
    }
    if (healthPercent < 0.25) {
      armorColor = '#1a1a1a'; // Stealth black
      armorAccent = '#2d2d2d';
      armorHighlight = '#3d3d3d';
    }

    // Modern tactical operator body
    ctx.fillStyle = armorColor;
    ctx.fillRect(player.position.x - 16, player.position.y - 20, 32, 40);
    
    // Enhanced player knockback visual effects
    if (gameState.playerKnockback && gameState.playerKnockback.timeLeft > 0) {
      const knockbackIntensity = gameState.playerKnockback.timeLeft / 400;
      
      // Player motion blur effect
      ctx.save();
      ctx.globalAlpha = 0.4;
      
      // Draw motion blur trail
      for (let i = 1; i <= 4; i++) {
        const trailX = player.position.x - (gameState.playerKnockback.velocity.x * i * 0.2);
        const trailY = player.position.y - (gameState.playerKnockback.velocity.y * i * 0.2);
        ctx.globalAlpha = 0.4 / i;
        ctx.fillStyle = armorColor;
        ctx.fillRect(trailX - 16, trailY - 20, 32, 40);
      }
      ctx.restore();
      
      // Impact flash around player
      ctx.save();
      ctx.globalAlpha = knockbackIntensity * 0.5;
      ctx.strokeStyle = '#ff6666';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 40, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      
      // Damage sparks
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const distance = 25 + Math.random() * 15;
        const sparkX = player.position.x + Math.cos(angle) * distance;
        const sparkY = player.position.y + Math.sin(angle) * distance;
        
        ctx.save();
        ctx.globalAlpha = knockbackIntensity * 0.8;
        ctx.fillStyle = '#ffff88';
        ctx.beginPath();
        ctx.arc(sparkX, sparkY, 2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }
    }
    
    // Tactical vest with MOLLE system
    ctx.fillStyle = armorAccent;
    ctx.fillRect(player.position.x - 14, player.position.y - 17, 28, 8); // Chest plate
    ctx.fillRect(player.position.x - 14, player.position.y - 6, 28, 8);  // Mid section
    ctx.fillRect(player.position.x - 14, player.position.y + 5, 28, 8);  // Lower section
    
    // MOLLE webbing details
    ctx.fillStyle = armorHighlight;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        ctx.fillRect(player.position.x - 12 + (j * 6), player.position.y - 15 + (i * 7), 4, 2);
      }
    }

    // Tactical pouches and equipment
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(player.position.x - 18, player.position.y - 8, 4, 6); // Left pouch
    ctx.fillRect(player.position.x + 14, player.position.y - 8, 4, 6); // Right pouch
    ctx.fillRect(player.position.x - 6, player.position.y + 12, 12, 3); // Belt
    
    // Radio and equipment
    ctx.fillStyle = '#333333';
    ctx.fillRect(player.position.x - 16, player.position.y - 18, 3, 4); // Radio
    ctx.fillRect(player.position.x + 13, player.position.y - 16, 2, 6); // Antenna

    // Modern tactical helmet
    ctx.fillStyle = '#d4a574'; // Skin
    ctx.beginPath();
    ctx.arc(player.position.x, player.position.y - 27, 11, 0, 2 * Math.PI);
    ctx.fill();
    
    // Advanced combat helmet
    ctx.fillStyle = armorColor;
    ctx.beginPath();
    ctx.arc(player.position.x, player.position.y - 29, 12, Math.PI, 2 * Math.PI);
    ctx.fill();
    
    // Night vision goggles
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(player.position.x - 9, player.position.y - 31, 18, 5);
    ctx.fillStyle = '#00ff00'; // NVG glow
    ctx.beginPath();
    ctx.arc(player.position.x - 4, player.position.y - 29, 2, 0, 2 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(player.position.x + 4, player.position.y - 29, 2, 0, 2 * Math.PI);
    ctx.fill();
    
    // Helmet accessories
    ctx.fillStyle = '#666666';
    ctx.fillRect(player.position.x - 12, player.position.y - 32, 2, 3); // Mount
    ctx.fillRect(player.position.x + 10, player.position.y - 32, 2, 3); // Mount

    // Tactical arms with gear
    ctx.fillStyle = armorColor;
    ctx.fillRect(player.position.x - 24, player.position.y - 17, 12, 28);
    ctx.fillRect(player.position.x + 12, player.position.y - 17, 12, 28);
    
    // Tactical shoulder pads with patches
    ctx.fillStyle = armorAccent;
    ctx.fillRect(player.position.x - 26, player.position.y - 19, 10, 10);
    ctx.fillRect(player.position.x + 16, player.position.y - 19, 10, 10);
    
    // Unit patches
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(player.position.x - 24, player.position.y - 17, 6, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.position.x + 18, player.position.y - 17, 6, 4);
    
    // Tactical gloves
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(player.position.x - 26, player.position.y + 8, 6, 8);
    ctx.fillRect(player.position.x + 20, player.position.y + 8, 6, 8);
    
    // Enhanced weapon rendering
    ctx.fillStyle = player.currentWeapon.color;
    
    // Modern tactical weapons
    if (player.currentWeapon.id === 'shotgun') {
      // Tactical shotgun with rail system
      ctx.fillRect(player.position.x + 15, player.position.y - 11, 28, 10);
      ctx.fillRect(player.position.x + 38, player.position.y - 9, 12, 6);
      ctx.fillStyle = '#666666';
      ctx.fillRect(player.position.x + 18, player.position.y - 14, 20, 2); // Rail
      ctx.fillRect(player.position.x + 22, player.position.y + 2, 8, 5); // Pump
    } else if (player.currentWeapon.id === 'sniper') {
      // Modern sniper rifle with advanced scope
      ctx.fillRect(player.position.x + 15, player.position.y - 10, 40, 6);
      ctx.fillRect(player.position.x + 45, player.position.y - 8, 10, 2);
      ctx.fillStyle = '#333333';
      ctx.fillRect(player.position.x + 25, player.position.y - 16, 15, 4); // Advanced scope
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(player.position.x + 32, player.position.y - 15, 1, 2); // Laser dot
    } else if (player.currentWeapon.id === 'machinegun') {
      // Heavy machine gun with bipod
      ctx.fillRect(player.position.x + 15, player.position.y - 13, 32, 12);
      ctx.fillRect(player.position.x + 42, player.position.y - 9, 10, 4);
      ctx.fillStyle = '#666666';
      ctx.fillRect(player.position.x + 20, player.position.y - 18, 20, 4); // Ammo belt
      ctx.fillRect(player.position.x + 35, player.position.y + 5, 2, 8); // Bipod leg
      ctx.fillRect(player.position.x + 40, player.position.y + 5, 2, 8); // Bipod leg
    } else if (player.currentWeapon.id === 'rifle') {
      // Modern assault rifle with attachments
      ctx.fillRect(player.position.x + 15, player.position.y - 11, 26, 9);
      ctx.fillRect(player.position.x + 36, player.position.y - 8, 8, 3);
      ctx.fillStyle = '#666666';
      ctx.fillRect(player.position.x + 18, player.position.y - 14, 15, 2); // Rail system
      ctx.fillRect(player.position.x + 20, player.position.y + 2, 4, 8); // Foregrip
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(player.position.x + 28, player.position.y - 13, 2, 1); // Red dot sight
    } else {
      // Tactical pistol with laser
      ctx.fillRect(player.position.x + 15, player.position.y - 9, 20, 8);
      ctx.fillRect(player.position.x + 30, player.position.y - 7, 6, 4);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(player.position.x + 18, player.position.y - 5, 1, 1); // Laser sight
    }

    // Tactical pants and gear
    ctx.fillStyle = armorColor;
    ctx.fillRect(player.position.x - 12, player.position.y + 20, 10, 22);
    ctx.fillRect(player.position.x + 2, player.position.y + 20, 10, 22);
    
    // Tactical knee pads with straps
    ctx.fillStyle = armorAccent;
    ctx.fillRect(player.position.x - 13, player.position.y + 28, 12, 6);
    ctx.fillRect(player.position.x + 1, player.position.y + 28, 12, 6);
    
    // Cargo pockets
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(player.position.x - 14, player.position.y + 22, 3, 8);
    ctx.fillRect(player.position.x + 11, player.position.y + 22, 3, 8);
    
    // Modern tactical boots
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(player.position.x - 14, player.position.y + 40, 12, 10);
    ctx.fillRect(player.position.x + 2, player.position.y + 40, 12, 10);
    
    // Boot laces and details
    ctx.fillStyle = '#333333';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(player.position.x - 12 + (i * 2), player.position.y + 42, 1, 1);
      ctx.fillRect(player.position.x + 4 + (i * 2), player.position.y + 42, 1, 1);
    }

    // EPIC MELEE ATTACK EXPLOSION
    if (gameState.isMeleeAttacking) {
      const explosionRadius = 80;
      
      // Professional explosion with multiple rings
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#ff8888';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, explosionRadius + 10, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = '#ff6666';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, explosionRadius, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      
      // Main explosion ring with inner glow
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, explosionRadius, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Inner explosion ring
      ctx.strokeStyle = '#ffaaaa';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, explosionRadius - 15, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Enhanced explosion particles
      for (let i = 0; i < 12; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const distance = explosionRadius + Math.random() * 30;
        const particleX = player.position.x + Math.cos(angle) * distance;
        const particleY = player.position.y + Math.sin(angle) * distance;
        
        // Large particle glow
        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#ff6666';
        ctx.beginPath();
        ctx.arc(particleX, particleY, 8, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
        
        // Bright particle core
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(particleX, particleY, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        // Inner particle core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(particleX, particleY, 2, 0, 2 * Math.PI);
        ctx.fill();
      }
      
      // Central explosion flash
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(player.position.x, player.position.y, 25, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
    }

    // PROFESSIONAL ITEM DROPS
    gameState.weaponDrops.forEach(drop => {
      const pulseIntensity = 0.4 + Math.sin(Date.now() * 0.01) * 0.3;
      
      // Enhanced glow effect with multiple layers
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.3;
      ctx.fillStyle = drop.weapon.color;
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 35, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.6;
      ctx.fillStyle = drop.weapon.color;
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 25, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Professional weapon crate
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(drop.position.x - 18, drop.position.y - 18, 36, 36);
      
      // Crate details
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(drop.position.x - 16, drop.position.y - 16, 32, 4);
      ctx.fillRect(drop.position.x - 16, drop.position.y + 12, 32, 4);
      ctx.fillRect(drop.position.x - 16, drop.position.y - 2, 32, 4);
      
      // Metal corners
      ctx.fillStyle = '#666666';
      ctx.fillRect(drop.position.x - 18, drop.position.y - 18, 4, 4);
      ctx.fillRect(drop.position.x + 14, drop.position.y - 18, 4, 4);
      ctx.fillRect(drop.position.x - 18, drop.position.y + 14, 4, 4);
      ctx.fillRect(drop.position.x + 14, drop.position.y + 14, 4, 4);
      
      // Enhanced weapon border with glow
      ctx.save();
      ctx.globalAlpha = pulseIntensity;
      ctx.strokeStyle = drop.weapon.color;
      ctx.lineWidth = 5;
      ctx.strokeRect(drop.position.x - 18, drop.position.y - 18, 36, 36);
      ctx.restore();
      
      ctx.strokeStyle = drop.weapon.color;
      ctx.lineWidth = 3;
      ctx.strokeRect(drop.position.x - 18, drop.position.y - 18, 36, 36);
      
      // Detailed weapon icons
      ctx.fillStyle = drop.weapon.color;
      if (drop.weapon.id === 'shotgun') {
        ctx.fillRect(drop.position.x - 12, drop.position.y - 4, 24, 8);
        ctx.fillRect(drop.position.x + 10, drop.position.y - 2, 6, 4);
        ctx.fillStyle = '#666666';
        ctx.fillRect(drop.position.x - 3, drop.position.y + 6, 6, 4);
      } else if (drop.weapon.id === 'sniper') {
        ctx.fillRect(drop.position.x - 14, drop.position.y - 2, 28, 4);
        ctx.fillRect(drop.position.x + 12, drop.position.y - 6, 6, 12);
        ctx.fillStyle = '#333333';
        ctx.fillRect(drop.position.x + 2, drop.position.y - 8, 8, 3);
      } else if (drop.weapon.id === 'machinegun') {
        ctx.fillRect(drop.position.x - 12, drop.position.y - 5, 24, 10);
        ctx.fillRect(drop.position.x + 10, drop.position.y - 2, 6, 1);
        ctx.fillStyle = '#666666';
        ctx.fillRect(drop.position.x + 8, drop.position.y + 7, 2, 6);
        ctx.fillRect(drop.position.x + 12, drop.position.y + 7, 2, 6);
      } else if (drop.weapon.id === 'rifle') {
        ctx.fillRect(drop.position.x - 10, drop.position.y - 4, 20, 8);
        ctx.fillRect(drop.position.x + 8, drop.position.y - 2, 4, 2);
        ctx.fillStyle = '#666666';
        ctx.fillRect(drop.position.x - 4, drop.position.y + 6, 3, 6);
      } else {
        ctx.fillRect(drop.position.x - 8, drop.position.y - 4, 16, 8);
        ctx.fillRect(drop.position.x + 6, drop.position.y - 2, 4, 4);
      }
      
      // Weapon name with better font
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeText(drop.weapon.name.toUpperCase(), drop.position.x, drop.position.y + 28);
      ctx.fillText(drop.weapon.name.toUpperCase(), drop.position.x, drop.position.y + 28);
    });

    // PROFESSIONAL AMMO DROPS
    gameState.ammoDrops.forEach(drop => {
      const pulseIntensity = 0.5 + Math.sin(Date.now() * 0.015) * 0.4;
      
      // Enhanced ammo glow
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.6;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 35, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.8;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 25, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Extra bright pulse layer
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.3;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 15, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Military ammo crate with details
      ctx.fillStyle = '#4a3a1a';
      ctx.fillRect(drop.position.x - 14, drop.position.y - 12, 28, 24);
      
      // Crate reinforcements
      ctx.fillStyle = '#3a2a0a';
      ctx.fillRect(drop.position.x - 12, drop.position.y - 10, 24, 3);
      ctx.fillRect(drop.position.x - 12, drop.position.y + 7, 24, 3);
      
      // Metal straps
      ctx.fillStyle = '#666666';
      ctx.fillRect(drop.position.x - 14, drop.position.y - 3, 28, 2);
      ctx.fillRect(drop.position.x - 14, drop.position.y + 1, 28, 2);
      
      // Visible ammunition
      ctx.fillStyle = '#fbbf24';
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 3; j++) {
          ctx.fillRect(
            drop.position.x - 10 + (i * 4),
            drop.position.y - 8 + (j * 5),
            2, 4
          );
        }
      }
      
      // Ammo count with outline
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(`+${drop.ammoAmount}`, drop.position.x, drop.position.y + 24);
      ctx.fillText(`+${drop.ammoAmount}`, drop.position.x, drop.position.y + 24);
      
      // Floating ammo indicator
      const floatOffset = Math.sin(Date.now() * 0.008) * 3;
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 10px monospace';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeText('AMMO', drop.position.x, drop.position.y - 18 + floatOffset);
      ctx.fillText('AMMO', drop.position.x, drop.position.y - 18 + floatOffset);
    });

    // PROFESSIONAL HEALTH DROPS
    gameState.healthDrops.forEach(drop => {
      const pulseIntensity = 0.5 + Math.sin(Date.now() * 0.018) * 0.4;
      
      // Enhanced health glow with healing aura
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.5;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 40, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      ctx.save();
      ctx.globalAlpha = pulseIntensity * 0.7;
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(drop.position.x, drop.position.y, 28, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Healing particles effect
      for (let i = 0; i < 4; i++) {
        const angle = (Date.now() * 0.003 + i * Math.PI / 2) % (Math.PI * 2);
        const radius = 20 + Math.sin(Date.now() * 0.005 + i) * 5;
        const particleX = drop.position.x + Math.cos(angle) * radius;
        const particleY = drop.position.y + Math.sin(angle) * radius;
        
        ctx.save();
        ctx.globalAlpha = pulseIntensity * 0.6;
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(particleX, particleY, 3, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }
      
      // Professional medical kit
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(drop.position.x - 15, drop.position.y - 12, 30, 24);
      
      // Medical kit details
      ctx.strokeStyle = '#cccccc';
      ctx.lineWidth = 2;
      ctx.strokeRect(drop.position.x - 15, drop.position.y - 12, 30, 24);
      
      // Handle and clasps
      ctx.fillStyle = '#999999';
      ctx.fillRect(drop.position.x - 4, drop.position.y - 15, 8, 3);
      ctx.fillRect(drop.position.x - 12, drop.position.y - 8, 3, 3);
      ctx.fillRect(drop.position.x + 9, drop.position.y - 8, 3, 3);
      
      // Large red cross
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(drop.position.x - 10, drop.position.y - 3, 20, 6);
      ctx.fillRect(drop.position.x - 3, drop.position.y - 10, 6, 20);
      
      // Cross outline
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.strokeRect(drop.position.x - 10, drop.position.y - 3, 20, 6);
      ctx.strokeRect(drop.position.x - 3, drop.position.y - 10, 6, 20);
      
      // Health amount with outline
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(`+${drop.healAmount}HP`, drop.position.x, drop.position.y + 26);
      ctx.fillText(`+${drop.healAmount}HP`, drop.position.x, drop.position.y + 26);
      
      // Floating health indicator
      const floatOffset = Math.sin(Date.now() * 0.01) * 4;
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 10px monospace';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.strokeText('HEALTH', drop.position.x, drop.position.y - 20 + floatOffset);
      ctx.fillText('HEALTH', drop.position.x, drop.position.y - 20 + floatOffset);
    });

    // ENHANCED ENEMIES - NO OVERLAP SYSTEM
    const enemyPositions = new Map();
    
    gameState.enemies.forEach((enemy, index) => {
      // Collision avoidance system
      let adjustedPosition = { ...enemy.position };
      
      // Check against other enemies
      for (let i = 0; i < index; i++) {
        const otherEnemy = gameState.enemies[i];
        const distance = Math.sqrt(
          Math.pow(adjustedPosition.x - otherEnemy.position.x, 2) + 
          Math.pow(adjustedPosition.y - otherEnemy.position.y, 2)
        );
        
        const minDistance = (enemy.size + otherEnemy.size) / 2 + 10;
        
        if (distance < minDistance) {
          // Push away from other enemy
          const angle = Math.atan2(
            adjustedPosition.y - otherEnemy.position.y,
            adjustedPosition.x - otherEnemy.position.x
          );
          adjustedPosition.x = otherEnemy.position.x + Math.cos(angle) * minDistance;
          adjustedPosition.y = otherEnemy.position.y + Math.sin(angle) * minDistance;
        }
      }
      
      const baseColor = getEnemyColor(enemy.type);
      const color = enemy.isHit ? '#ffffff' : baseColor;
      
      // Enhanced knockback visual effects
      const knockback = gameState.enemyKnockbacks[enemy.id];
      let knockbackIntensity = 0;
      if (knockback && knockback.timeLeft > 0) {
        knockbackIntensity = knockback.intensity;
        
        // Knockback motion blur effect
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = color;
        
        // Draw motion blur trail
        for (let i = 1; i <= 3; i++) {
          const trailX = adjustedPosition.x - (knockback.velocity.x * i * 0.3);
          const trailY = adjustedPosition.y - (knockback.velocity.y * i * 0.3);
          ctx.globalAlpha = 0.3 / i;
          
          if (enemy.type === 'zombie') {
            ctx.fillRect(trailX - 14, trailY - 18, 28, 36);
          } else if (enemy.type === 'runner') {
            ctx.fillRect(trailX - 12, trailY - 15, 24, 30);
          } else if (enemy.type === 'tank') {
            ctx.fillRect(trailX - 20, trailY - 25, 40, 50);
          } else if (enemy.type === 'boss') {
            ctx.fillRect(trailX - 40, trailY - 45, 80, 90);
          }
        }
        ctx.restore();
        
        // Impact particles around enemy
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const distance = 15 + knockbackIntensity * 10;
          const particleX = adjustedPosition.x + Math.cos(angle) * distance;
          const particleY = adjustedPosition.y + Math.sin(angle) * distance;
          
          ctx.save();
          ctx.globalAlpha = knockbackIntensity * 0.6;
          ctx.fillStyle = '#ffaa44';
          ctx.beginPath();
          ctx.arc(particleX, particleY, 3, 0, 2 * Math.PI);
          ctx.fill();
          ctx.restore();
        }
        
        // Knockback glow around enemy
        ctx.save();
        ctx.globalAlpha = knockbackIntensity * 0.4;
        ctx.strokeStyle = '#ffaa44';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y, enemy.size + 10, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }
      
      // Enhanced enemy shadow with blur
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.ellipse(adjustedPosition.x, adjustedPosition.y + enemy.size, enemy.size * 0.9, enemy.size * 0.4, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      if (enemy.type === 'zombie') {
        // Modern infected soldier
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 14, adjustedPosition.y - 18, 28, 36);
        
        // Infected military head
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#4a3a2a';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 23, 9, 0, 2 * Math.PI);
        ctx.fill();
        
        // Infected tactical helmet (damaged)
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#1a1a1a';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 25, 10, Math.PI, 2 * Math.PI);
        ctx.fill();
        
        // Glowing infected eyes
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x - 3, adjustedPosition.y - 24, 2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(adjustedPosition.x + 3, adjustedPosition.y - 24, 2, 0, 2 * Math.PI);
        ctx.fill();
        
        // Torn tactical vest
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#2a2a1a';
        ctx.fillRect(adjustedPosition.x - 12, adjustedPosition.y - 12, 24, 8);
        ctx.fillRect(adjustedPosition.x - 10, adjustedPosition.y + 2, 20, 6);
        
        // Damaged equipment
        ctx.fillStyle = '#666666';
        ctx.fillRect(adjustedPosition.x - 14, adjustedPosition.y - 8, 2, 4); // Broken radio
        
        // Infected arms
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 20, adjustedPosition.y - 12, 10, 24);
        ctx.fillRect(adjustedPosition.x + 10, adjustedPosition.y - 12, 10, 24);
        
        // Clawed tactical gloves
        ctx.fillStyle = '#666666';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(adjustedPosition.x - 18 + (i * 2), adjustedPosition.y + 10, 1, 8);
          ctx.fillRect(adjustedPosition.x + 12 + (i * 2), adjustedPosition.y + 10, 1, 8);
        }
        
        // Tactical pants (torn)
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 10, adjustedPosition.y + 18, 8, 18);
        ctx.fillRect(adjustedPosition.x + 2, adjustedPosition.y + 18, 8, 18);
        
        // Combat boots
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(adjustedPosition.x - 12, adjustedPosition.y + 34, 10, 8);
        ctx.fillRect(adjustedPosition.x + 2, adjustedPosition.y + 34, 10, 8);
        
      } else if (enemy.type === 'runner') {
        // Elite special forces runner
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 12, adjustedPosition.y - 15, 24, 30);
        
        // Speed lines (more tactical)
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(adjustedPosition.x - 30 - (i * 5), adjustedPosition.y - 10 + (i * 3));
          ctx.lineTo(adjustedPosition.x - 20 - (i * 5), adjustedPosition.y - 8 + (i * 3));
          ctx.stroke();
        }
        
        // Special ops head
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#c4a574';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 20, 8, 0, 2 * Math.PI);
        ctx.fill();
        
        // Tactical balaclava
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#1a1a1a';
        ctx.fillRect(adjustedPosition.x - 6, adjustedPosition.y - 24, 12, 8);
        
        // Night vision goggles (glowing)
        ctx.fillStyle = '#00ff88';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x - 3, adjustedPosition.y - 21, 2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(adjustedPosition.x + 3, adjustedPosition.y - 21, 2, 0, 2 * Math.PI);
        ctx.fill();
        
        // Lightweight tactical vest
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#2a4a2a';
        ctx.fillRect(adjustedPosition.x - 10, adjustedPosition.y - 10, 20, 6);
        ctx.fillRect(adjustedPosition.x - 8, adjustedPosition.y + 2, 16, 4);
        
        // Athletic arms with gear
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 17, adjustedPosition.y - 10, 8, 20);
        ctx.fillRect(adjustedPosition.x + 9, adjustedPosition.y - 10, 8, 20);
        
        // Tactical gloves
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(adjustedPosition.x - 19, adjustedPosition.y + 8, 6, 6);
        ctx.fillRect(adjustedPosition.x + 13, adjustedPosition.y + 8, 6, 6);
        
        // Tactical pants
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 8, adjustedPosition.y + 15, 7, 15);
        ctx.fillRect(adjustedPosition.x + 1, adjustedPosition.y + 15, 7, 15);
        
        // Running boots
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(adjustedPosition.x - 10, adjustedPosition.y + 28, 8, 6);
        ctx.fillRect(adjustedPosition.x + 2, adjustedPosition.y + 28, 8, 6);
        
      } else if (enemy.type === 'tank') {
        // Heavy assault trooper
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 20, adjustedPosition.y - 25, 40, 50);
        
        // Advanced body armor
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#3a3a3a';
        ctx.fillRect(adjustedPosition.x - 17, adjustedPosition.y - 20, 34, 10);
        ctx.fillRect(adjustedPosition.x - 17, adjustedPosition.y - 6, 34, 10);
        ctx.fillRect(adjustedPosition.x - 17, adjustedPosition.y + 8, 34, 10);
        ctx.fillRect(adjustedPosition.x - 17, adjustedPosition.y + 22, 34, 10);
        
        // Armor plating details
        ctx.fillStyle = '#1a1a1a';
        for (let i = 0; i < 5; i++) {
          for (let j = 0; j < 7; j++) {
            ctx.beginPath();
            ctx.arc(adjustedPosition.x - 14 + (j * 4), adjustedPosition.y - 18 + (i * 8), 1, 0, 2 * Math.PI);
            ctx.fill();
          }
        }
        
        // Heavy trooper head
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#c4a574';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 30, 10, 0, 2 * Math.PI);
        ctx.fill();
        
        // Advanced combat helmet
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#1a1a1a';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 32, 12, Math.PI, 2 * Math.PI);
        ctx.fill();
        
        // Tactical HUD visor
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(adjustedPosition.x - 8, adjustedPosition.y - 34, 16, 4);
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(adjustedPosition.x - 6, adjustedPosition.y - 33, 12, 1); // HUD line
        
        // Heavy armored arms
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 28, adjustedPosition.y - 18, 12, 30);
        ctx.fillRect(adjustedPosition.x + 16, adjustedPosition.y - 18, 12, 30);
        
        // Shoulder mounted weapons
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(adjustedPosition.x - 26, adjustedPosition.y - 15, 10, 8);
        ctx.fillRect(adjustedPosition.x + 16, adjustedPosition.y - 15, 10, 8);
        
        // Weapon barrels
        ctx.fillStyle = '#666666';
        ctx.fillRect(adjustedPosition.x - 24, adjustedPosition.y - 18, 2, 6);
        ctx.fillRect(adjustedPosition.x + 22, adjustedPosition.y - 18, 2, 6);
        
        // Armored legs
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 14, adjustedPosition.y + 25, 12, 25);
        ctx.fillRect(adjustedPosition.x + 2, adjustedPosition.y + 25, 12, 25);
        
        // Armored knee guards
        ctx.fillStyle = '#3a3a3a';
        ctx.fillRect(adjustedPosition.x - 15, adjustedPosition.y + 32, 14, 6);
        ctx.fillRect(adjustedPosition.x + 1, adjustedPosition.y + 32, 14, 6);
        
        // Heavy combat boots
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(adjustedPosition.x - 16, adjustedPosition.y + 48, 14, 10);
        ctx.fillRect(adjustedPosition.x + 2, adjustedPosition.y + 48, 14, 10);
        
      } else if (enemy.type === 'boss') {
        // Elite commander mech suit
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 40, adjustedPosition.y - 45, 80, 90);
        
        // Advanced mech plating
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#2a2a2a';
        for (let i = 0; i < 7; i++) {
          ctx.fillRect(adjustedPosition.x - 36, adjustedPosition.y - 40 + (i * 12), 72, 8);
        }
        
        // Mech weapon systems
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = '#666666';
          ctx.fillRect(adjustedPosition.x - 32 + (i * 7), adjustedPosition.y - 42, 2, 8);
        }
        
        // Command helmet
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#c4a574';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 55, 18, 0, 2 * Math.PI);
        ctx.fill();
        
        // Advanced command helmet
        ctx.fillStyle = enemy.isHit ? '#ffffff' : '#1a1a1a';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x, adjustedPosition.y - 58, 20, Math.PI, 2 * Math.PI);
        ctx.fill();
        
        // Command antenna array
        ctx.fillStyle = '#666666';
        for (let i = 0; i < 5; i++) {
          ctx.fillRect(adjustedPosition.x - 16 + (i * 8), adjustedPosition.y - 75, 2, 15);
        }
        
        // Command visor array
        ctx.fillStyle = '#00ff00';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(adjustedPosition.x - 12 + (i * 8), adjustedPosition.y - 60, 4, 6);
        }
        
        // Tactical display eyes
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(adjustedPosition.x - 8, adjustedPosition.y - 58, 4, 0, 2 * Math.PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(adjustedPosition.x + 8, adjustedPosition.y - 58, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Heavy weapon arms
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 55, adjustedPosition.y - 30, 18, 45);
        ctx.fillRect(adjustedPosition.x + 37, adjustedPosition.y - 30, 18, 45);
        
        // Mounted weapon systems
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#666666';
          ctx.fillRect(adjustedPosition.x - 57, adjustedPosition.y - 25 + (i * 10), 4, 8);
          ctx.fillRect(adjustedPosition.x + 53, adjustedPosition.y - 25 + (i * 10), 4, 8);
        }
        
        // Weapon barrels
        ctx.fillStyle = '#1a1a1a';
        for (let i = 0; i < 6; i++) {
          ctx.fillRect(adjustedPosition.x - 53 + (i * 2), adjustedPosition.y + 12, 2, 15);
          ctx.fillRect(adjustedPosition.x + 41 + (i * 2), adjustedPosition.y + 12, 2, 15);
        }
        
        // Heavy mech legs
        ctx.fillStyle = color;
        ctx.fillRect(adjustedPosition.x - 25, adjustedPosition.y + 45, 20, 35);
        ctx.fillRect(adjustedPosition.x + 5, adjustedPosition.y + 45, 20, 35);
        
        // Hydraulic systems
        ctx.fillStyle = '#666666';
        ctx.fillRect(adjustedPosition.x - 22, adjustedPosition.y + 50, 3, 25);
        ctx.fillRect(adjustedPosition.x + 19, adjustedPosition.y + 50, 3, 25);
        
        // Heavy mech feet
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(adjustedPosition.x - 28, adjustedPosition.y + 78, 23, 12);
        ctx.fillRect(adjustedPosition.x + 5, adjustedPosition.y + 78, 23, 12);
        
        // Professional health bar
        const healthBarWidth = 100;
        const healthBarHeight = 10;
        const healthPercent = enemy.health / enemy.maxHealth;
        
        // Health bar background
        ctx.fillStyle = '#2a0a0a';
        ctx.fillRect(adjustedPosition.x - healthBarWidth/2 - 3, adjustedPosition.y - 75, healthBarWidth + 6, healthBarHeight + 6);
        
        // Health bar
        ctx.fillStyle = '#4a1a1a';
        ctx.fillRect(adjustedPosition.x - healthBarWidth/2, adjustedPosition.y - 72, healthBarWidth, healthBarHeight);
        
        // Current health with gradient
        const healthGradient = ctx.createLinearGradient(
          adjustedPosition.x - healthBarWidth/2, 0,
          adjustedPosition.x + healthBarWidth/2, 0
        );
        healthGradient.addColorStop(0, '#ff6666');
        healthGradient.addColorStop(0.5, '#ff4444');
        healthGradient.addColorStop(1, '#dc2626');
        ctx.fillStyle = healthGradient;
        ctx.fillRect(adjustedPosition.x - healthBarWidth/2, adjustedPosition.y - 72, healthBarWidth * healthPercent, healthBarHeight);
        
        // Health bar border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(adjustedPosition.x - healthBarWidth/2, adjustedPosition.y - 72, healthBarWidth, healthBarHeight);
        
        // Health text
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${enemy.health}/${enemy.maxHealth}`, adjustedPosition.x, adjustedPosition.y - 78);
      }
    });

    // Enhanced projectiles with professional trails
    gameState.projectiles.forEach(projectile => {
      // Enhanced projectile trail with multiple layers
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.strokeStyle = '#ff8888';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(
        projectile.position.x - projectile.velocity.x * 3,
        projectile.position.y - projectile.velocity.y * 3
      );
      ctx.lineTo(projectile.position.x, projectile.position.y);
      ctx.stroke();
      ctx.restore();
      
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = '#ff6666';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(
        projectile.position.x - projectile.velocity.x * 2.5,
        projectile.position.y - projectile.velocity.y * 2.5
      );
      ctx.lineTo(projectile.position.x, projectile.position.y);
      ctx.stroke();
      ctx.restore();
      
      // Main bright projectile trail
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(
        projectile.position.x - projectile.velocity.x * 2,
        projectile.position.y - projectile.velocity.y * 2
      );
      ctx.lineTo(projectile.position.x, projectile.position.y);
      ctx.stroke();
      
      // Enhanced projectile core with bright glow
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#ff6666';
      ctx.beginPath();
      ctx.arc(projectile.position.x, projectile.position.y, projectile.size + 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      // Bright projectile core
      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.arc(projectile.position.x, projectile.position.y, projectile.size + 1, 0, 2 * Math.PI);
      ctx.fill();
      
      // Inner white core
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(projectile.position.x, projectile.position.y, projectile.size - 2, 0, 2 * Math.PI);
      ctx.fill();
    });

    // Enhanced damage indicators
    gameState.damageIndicators.forEach(indicator => {
      ctx.save();
      const alpha = indicator.timeLeft / 800;
      
      // Enhanced text glow with multiple layers
      ctx.globalAlpha = alpha * 0.5;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`-${indicator.damage}`, indicator.position.x + 1, indicator.position.y + 1);
      
      ctx.globalAlpha = alpha * 0.4;
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`-${indicator.damage}`, indicator.position.x, indicator.position.y);
      
      // Main bright damage text
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ff6666';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`-${indicator.damage}`, indicator.position.x, indicator.position.y);
      
      // Inner bright text
      ctx.globalAlpha = alpha * 0.8;
      ctx.fillStyle = '#ffaaaa';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`-${indicator.damage}`, indicator.position.x, indicator.position.y);
      ctx.restore();
    });

    // PROFESSIONAL CROSSHAIR SYSTEM
    const mouseX = gameState.mousePosition.x;
    const mouseY = gameState.mousePosition.y;
    const weapon = gameState.player.currentWeapon;
    
    ctx.strokeStyle = weapon.color;
    ctx.lineWidth = 2;
    
    if (weapon.id === 'sniper') {
      // Professional sniper scope with crosshairs
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 35, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.restore();
      
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 32, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Inner scope ring
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 25, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(mouseX - 40, mouseY);
      ctx.lineTo(mouseX + 40, mouseY);
      ctx.moveTo(mouseX, mouseY - 40);
      ctx.lineTo(mouseX, mouseY + 40);
      ctx.stroke();
      
      // Center dot with glow
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 2, 0, 2 * Math.PI);
      ctx.fill();
      
    } else if (weapon.id === 'shotgun') {
      // Enhanced shotgun spread indicator
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mouseX - 25, mouseY - 25);
      ctx.lineTo(mouseX + 25, mouseY + 25);
      ctx.moveTo(mouseX + 25, mouseY - 25);
      ctx.lineTo(mouseX - 25, mouseY + 25);
      ctx.moveTo(mouseX - 22, mouseY);
      ctx.lineTo(mouseX + 22, mouseY);
      ctx.moveTo(mouseX, mouseY - 22);
      ctx.lineTo(mouseX, mouseY + 22);
      ctx.stroke();
      ctx.restore();
      
      // Main crosshair
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(mouseX - 20, mouseY - 20);
      ctx.lineTo(mouseX + 20, mouseY + 20);
      ctx.moveTo(mouseX + 20, mouseY - 20);
      ctx.lineTo(mouseX - 20, mouseY + 20);
      ctx.moveTo(mouseX - 18, mouseY);
      ctx.lineTo(mouseX + 18, mouseY);
      ctx.moveTo(mouseX, mouseY - 18);
      ctx.lineTo(mouseX, mouseY + 18);
      ctx.stroke();
      
      // Center glow
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 3, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
    } else {
      // Enhanced standard crosshair with glow
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = weapon.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(mouseX - 18, mouseY);
      ctx.lineTo(mouseX + 18, mouseY);
      ctx.moveTo(mouseX, mouseY - 18);
      ctx.lineTo(mouseX, mouseY + 18);
      ctx.stroke();
      ctx.restore();
      
      ctx.beginPath();
      ctx.moveTo(mouseX - 16, mouseY);
      ctx.lineTo(mouseX + 16, mouseY);
      ctx.moveTo(mouseX, mouseY - 16);
      ctx.lineTo(mouseX, mouseY + 16);
      ctx.stroke();
      
      // Enhanced center dot with glow
      ctx.save();
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 4, 0, 2 * Math.PI);
      ctx.fill();
      ctx.restore();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mouseX, mouseY, 2, 0, 2 * Math.PI);
      ctx.fill();
    }

    // Restore transform if screen shake was applied
    if (gameState.playerScreenShake) {
      ctx.translate(-shakeX, -shakeY);
    }
  }, [gameState, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="border-2 border-red-900 rounded bg-slate-900 image-rendering-pixelated"
    />
  );
};