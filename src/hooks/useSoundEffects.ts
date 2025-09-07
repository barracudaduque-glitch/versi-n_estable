import { useCallback, useRef } from 'react';

interface SoundEffects {
  playShoot: (weaponType: string) => void;
  playReload: () => void;
  playExplosion: () => void;
  playEnemyHit: () => void;
  playEnemyDeath: () => void;
  playPlayerHit: () => void;
  playPickup: () => void;
  playWaveStart: () => void;
  playBossSpawn: () => void;
  playGameOver: () => void;
  playMenuMusic: () => void;
  playGameMusic: () => void;
  stopAllMusic: () => void;
}

export const useSoundEffects = (): SoundEffects => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const musicRef = useRef<HTMLAudioElement | null>(null);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const createDistortedBeep = useCallback((frequency: number, duration: number, volume: number = 0.4, distortion: number = 20) => {
    const audioContext = getAudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const waveShaperNode = audioContext.createWaveShaper();

    // Create distortion curve for heavy metal effect
    const samples = 44100;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + distortion) * x * 20 * Math.PI / 180) / (Math.PI + distortion * Math.abs(x));
    }
    waveShaperNode.curve = curve;
    waveShaperNode.oversample = '4x';

    oscillator.connect(waveShaperNode);
    waveShaperNode.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.type = 'sawtooth'; // More aggressive than square

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
  }, [getAudioContext]);

  const createHeavyNoise = useCallback((duration: number, volume: number = 0.3, filterFreq: number = 2000) => {
    const audioContext = getAudioContext();
    const bufferSize = audioContext.sampleRate * duration;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = buffer.getChannelData(0);

    // Create more aggressive noise
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.sin(i * 0.01);
    }

    const whiteNoise = audioContext.createBufferSource();
    whiteNoise.buffer = buffer;

    // Add low-pass filter for heavier sound
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, audioContext.currentTime);
    filter.Q.setValueAtTime(15, audioContext.currentTime);

    const gainNode = audioContext.createGain();
    gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

    whiteNoise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    whiteNoise.start(audioContext.currentTime);
  }, [getAudioContext]);

  const createMetalRiff = useCallback((notes: number[], duration: number, volume: number = 0.2) => {
    notes.forEach((note, index) => {
      setTimeout(() => {
        createDistortedBeep(note, duration, volume, 30);
      }, index * (duration * 1000 * 0.8));
    });
  }, [createDistortedBeep]);

  const playShoot = useCallback((weaponType: string) => {
    switch (weaponType) {
      case 'pistol':
        createDistortedBeep(400, 0.15, 0.4, 25);
        createHeavyNoise(0.08, 0.2, 1500);
        break;
      case 'rifle':
        createDistortedBeep(300, 0.2, 0.5, 35);
        createHeavyNoise(0.12, 0.3, 1200);
        setTimeout(() => createDistortedBeep(250, 0.1, 0.3, 20), 50);
        break;
      case 'sniper':
        createDistortedBeep(150, 0.4, 0.6, 45);
        createHeavyNoise(0.3, 0.4, 800);
        setTimeout(() => createDistortedBeep(100, 0.3, 0.4, 30), 100);
        setTimeout(() => createDistortedBeep(80, 0.2, 0.2, 15), 300);
        break;
      case 'shotgun':
        createHeavyNoise(0.3, 0.6, 600);
        createDistortedBeep(200, 0.25, 0.5, 40);
        setTimeout(() => createDistortedBeep(150, 0.2, 0.4, 35), 80);
        setTimeout(() => createDistortedBeep(100, 0.15, 0.3, 25), 150);
        break;
      case 'machinegun':
        createDistortedBeep(350, 0.1, 0.4, 30);
        createHeavyNoise(0.05, 0.2, 1800);
        break;
      default:
        createDistortedBeep(400, 0.15, 0.4, 25);
    }
  }, [createDistortedBeep, createHeavyNoise]);

  const playReload = useCallback(() => {
    // Heavy metal reload - aggressive mechanical sounds
    setTimeout(() => createDistortedBeep(800, 0.08, 0.3, 20), 0);
    setTimeout(() => createHeavyNoise(0.05, 0.2, 2000), 100);
    setTimeout(() => createDistortedBeep(600, 0.08, 0.3, 25), 200);
    setTimeout(() => createDistortedBeep(1000, 0.12, 0.4, 30), 300);
    setTimeout(() => createHeavyNoise(0.08, 0.3, 1500), 400);
  }, [createDistortedBeep, createHeavyNoise]);

  const playExplosion = useCallback(() => {
    // BRUTAL explosion with heavy distortion
    createHeavyNoise(0.8, 0.8, 400);
    createDistortedBeep(60, 0.5, 0.7, 60);
    setTimeout(() => createDistortedBeep(40, 0.4, 0.6, 50), 150);
    setTimeout(() => createDistortedBeep(30, 0.6, 0.5, 40), 300);
    setTimeout(() => createHeavyNoise(0.4, 0.4, 200), 200);
    
    // Add some metal-style harmonics
    setTimeout(() => createDistortedBeep(120, 0.3, 0.4, 35), 100);
    setTimeout(() => createDistortedBeep(180, 0.2, 0.3, 25), 250);
  }, [createDistortedBeep, createHeavyNoise]);

  const playEnemyHit = useCallback(() => {
    createDistortedBeep(180, 0.12, 0.3, 25);
    createHeavyNoise(0.06, 0.15, 1000);
  }, [createDistortedBeep, createHeavyNoise]);

  const playEnemyDeath = useCallback(() => {
    createDistortedBeep(120, 0.3, 0.4, 35);
    setTimeout(() => createDistortedBeep(80, 0.2, 0.3, 30), 120);
    createHeavyNoise(0.25, 0.2, 800);
  }, [createDistortedBeep, createHeavyNoise]);

  const playPlayerHit = useCallback(() => {
    createDistortedBeep(200, 0.25, 0.5, 40);
    createHeavyNoise(0.15, 0.3, 600);
    setTimeout(() => createDistortedBeep(150, 0.15, 0.3, 25), 100);
  }, [createDistortedBeep, createHeavyNoise]);

  const playPickup = useCallback(() => {
    // Power chord pickup sound
    createDistortedBeep(440, 0.15, 0.3, 25);
    setTimeout(() => createDistortedBeep(554, 0.15, 0.3, 25), 80);
    setTimeout(() => createDistortedBeep(659, 0.2, 0.4, 30), 160);
  }, [createDistortedBeep]);

  const playWaveStart = useCallback(() => {
    // Heavy metal fanfare - power chord progression
    const powerChord = [220, 277, 330]; // A, C#, E
    powerChord.forEach((note, index) => {
      setTimeout(() => {
        createDistortedBeep(note, 0.3, 0.4, 35);
        createDistortedBeep(note * 2, 0.3, 0.2, 25); // Octave
      }, index * 150);
    });
    
    setTimeout(() => {
      createDistortedBeep(440, 0.5, 0.5, 40);
      createDistortedBeep(880, 0.5, 0.3, 30);
    }, 600);
  }, [createDistortedBeep]);

  const playBossSpawn = useCallback(() => {
    // DOOM-style boss spawn - ultra heavy
    createHeavyNoise(1.5, 0.6, 200);
    createDistortedBeep(55, 1.2, 0.8, 70); // Ultra low and distorted
    
    // Ominous chord progression
    setTimeout(() => createDistortedBeep(65, 0.4, 0.6, 60), 300);
    setTimeout(() => createDistortedBeep(82, 0.4, 0.6, 60), 600);
    setTimeout(() => createDistortedBeep(98, 0.6, 0.7, 65), 900);
    
    // Add some high-pitched screech
    setTimeout(() => createDistortedBeep(2000, 0.2, 0.4, 50), 400);
    setTimeout(() => createDistortedBeep(1800, 0.2, 0.3, 45), 600);
  }, [createDistortedBeep, createHeavyNoise]);

  const playGameOver = useCallback(() => {
    // Death metal game over
    createHeavyNoise(1.2, 0.5, 300);
    createDistortedBeep(110, 0.5, 0.6, 50);
    setTimeout(() => createDistortedBeep(98, 0.5, 0.5, 45), 400);
    setTimeout(() => createDistortedBeep(82, 0.8, 0.6, 55), 800);
    
    // Final dramatic chord
    setTimeout(() => {
      createDistortedBeep(65, 1.0, 0.7, 60);
      createDistortedBeep(130, 1.0, 0.4, 40);
      createDistortedBeep(195, 1.0, 0.3, 35);
    }, 1000);
  }, [createDistortedBeep, createHeavyNoise]);

  const playMenuMusic = useCallback(() => {
    // Heavy metal menu theme - dark and ominous
    const playMenuRiff = () => {
      const riff = [220, 246, 220, 196, 220, 246, 277, 246]; // Heavy riff in A
      createMetalRiff(riff, 0.25, 0.15);
      
      // Add bass line
      setTimeout(() => {
        const bassLine = [110, 123, 110, 98];
        createMetalRiff(bassLine, 0.5, 0.2);
      }, 500);
    };
    
    playMenuRiff();
    const interval = setInterval(playMenuRiff, 4000);
    
    if (musicRef.current) {
      clearInterval(musicRef.current as any);
    }
    musicRef.current = interval as any;
  }, [createMetalRiff]);

  const playGameMusic = useCallback(() => {
    // Intense battle music - fast and aggressive
    const playBattleRiff = () => {
      const battleRiff = [165, 185, 220, 185, 165, 147, 165, 185]; // Fast aggressive riff
      createMetalRiff(battleRiff, 0.15, 0.12);
      
      // Add power chord backing
      setTimeout(() => {
        createDistortedBeep(82, 0.3, 0.1, 30);
        setTimeout(() => createDistortedBeep(98, 0.3, 0.1, 30), 300);
        setTimeout(() => createDistortedBeep(110, 0.3, 0.1, 30), 600);
      }, 200);
    };
    
    playBattleRiff();
    const interval = setInterval(playBattleRiff, 2000);
    
    if (musicRef.current) {
      clearInterval(musicRef.current as any);
    }
    musicRef.current = interval as any;
  }, [createMetalRiff, createDistortedBeep]);

  const stopAllMusic = useCallback(() => {
    if (musicRef.current) {
      clearInterval(musicRef.current as any);
      musicRef.current = null;
    }
  }, []);

  return {
    playShoot,
    playReload,
    playExplosion,
    playEnemyHit,
    playEnemyDeath,
    playPlayerHit,
    playPickup,
    playWaveStart,
    playBossSpawn,
    playGameOver,
    playMenuMusic,
    playGameMusic,
    stopAllMusic,
  };
};