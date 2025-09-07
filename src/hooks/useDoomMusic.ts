import { useCallback, useRef, useEffect } from 'react';

interface DoomMusic {
  playMenuMusic: () => void;
  playGameMusic: () => void;
  playBossMusic: () => void;
  stopAllMusic: () => void;
  setVolume: (volume: number) => void;
}

export const useDoomMusic = (): DoomMusic => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentMusicRef = useRef<{ stop: () => void } | null>(null);
  const volumeRef = useRef<number>(0.3);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const createOscillator = useCallback((frequency: number, type: OscillatorType = 'sawtooth') => {
    const audioContext = getAudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    return { oscillator, gainNode };
  }, [getAudioContext]);

  const createDistortedOscillator = useCallback((frequency: number, distortion: number = 20) => {
    const audioContext = getAudioContext();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const waveShaperNode = audioContext.createWaveShaper();
    const filterNode = audioContext.createBiquadFilter();

    // Create BRUTAL distortion curve for DOOM Eternal sound
    const samples = 44100;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // More aggressive distortion algorithm for heavier sound
      curve[i] = ((5 + distortion) * x * 30 * Math.PI / 180) / (Math.PI + distortion * Math.abs(x));
      // Add extra saturation for DOOM Eternal brutality
      curve[i] = Math.tanh(curve[i] * 2.5);
    }
    waveShaperNode.curve = curve;
    waveShaperNode.oversample = '4x';

    // Multi-stage filtering for DOOM Eternal tone
    filterNode.type = 'bandpass'; // Changed to bandpass for more focused aggression
    filterNode.frequency.setValueAtTime(1500, audioContext.currentTime); // Focused mid-range brutality
    filterNode.Q.setValueAtTime(15, audioContext.currentTime); // Higher Q for more resonance

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    
    oscillator.connect(waveShaperNode);
    waveShaperNode.connect(filterNode);
    filterNode.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    return { oscillator, gainNode };
  }, [getAudioContext]);

  const playDoomRiff = useCallback((notes: number[], duration: number, distortion: number = 25) => {
    const audioContext = getAudioContext();
    const oscillators: { oscillator: OscillatorNode; gainNode: GainNode }[] = [];
    
    notes.forEach((note, index) => {
      setTimeout(() => {
        const { oscillator, gainNode } = createDistortedOscillator(note, distortion);
        
        gainNode.gain.setValueAtTime(0, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(volumeRef.current, audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
        
        oscillators.push({ oscillator, gainNode });
      }, index * (duration * 1000 * 0.8));
    });
    
    return oscillators;
  }, [createDistortedOscillator, getAudioContext]);

  const playPowerChord = useCallback((rootNote: number, duration: number) => {
    const audioContext = getAudioContext();
    const notes = [rootNote, rootNote * 1.5, rootNote * 2]; // Root, fifth, octave
    
    const oscillators = notes.map(note => {
      const { oscillator, gainNode } = createDistortedOscillator(note, 30);
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(volumeRef.current * 0.7, audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
      
      return { oscillator, gainNode };
    });
    
    return oscillators;
  }, [createDistortedOscillator, getAudioContext]);

  const playMenuMusic = useCallback(() => {
    if (currentMusicRef.current) {
      currentMusicRef.current.stop();
    }

    // Simplified menu music for better performance
    const playSimpleLoop = () => {
      playPowerChord(58.3, 0.5);
      setTimeout(() => playPowerChord(65.4, 0.5), 600);
    };
    
    playSimpleLoop();
    const interval = setInterval(playSimpleLoop, 2000);
    
    currentMusicRef.current = {
      stop: () => clearInterval(interval)
    };
  }, [playDoomRiff, playPowerChord]);

  const playGameMusic = useCallback(() => {
    if (currentMusicRef.current) {
      currentMusicRef.current.stop();
    }

    // Simplified battle music for better performance
    const playSimpleBattle = () => {
      playPowerChord(73.4, 0.3);
      setTimeout(() => playPowerChord(82.4, 0.3), 400);
      setTimeout(() => playPowerChord(36.7, 0.4), 800);
    };
    
    playSimpleBattle();
    const interval = setInterval(playSimpleBattle, 1500);
    
    currentMusicRef.current = {
      stop: () => clearInterval(interval)
    };
  }, [playDoomRiff, playPowerChord]);

  const playBossMusic = useCallback(() => {
    if (currentMusicRef.current) {
      currentMusicRef.current.stop();
    }

    // Simplified boss music for better performance
    const playSimpleBoss = () => {
      playPowerChord(51.9, 0.6);
      setTimeout(() => playPowerChord(25.9, 0.8), 700);
      setTimeout(() => playPowerChord(61.7, 0.5), 1400);
    };
    
    playSimpleBoss();
    const interval = setInterval(playSimpleBoss, 2000);
    
    currentMusicRef.current = {
      stop: () => clearInterval(interval)
    };
  }, [playDoomRiff, playPowerChord]);

  const stopAllMusic = useCallback(() => {
    if (currentMusicRef.current) {
      currentMusicRef.current.stop();
      currentMusicRef.current = null;
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    volumeRef.current = Math.max(0, Math.min(1, volume));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllMusic();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [stopAllMusic]);

  return {
    playMenuMusic,
    playGameMusic,
    playBossMusic,
    stopAllMusic,
    setVolume,
  };
};