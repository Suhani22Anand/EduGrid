// Native Web Audio API Sound Generator
// No external asset dependencies, safe from network delays, highly responsive!

let isMuted = false;

export function setMuted(mute: boolean) {
  isMuted = mute;
}

export function getMuted(): boolean {
  return isMuted;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  return AudioContextClass ? new AudioContextClass() : null;
}

// Helper to play a simple synthesizer tone
function playTone(freq: number, type: OscillatorType, duration: number, gainValue = 0.1) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  // Resume context if suspended (browser security block)
  if (ctx.state === "suspended") {
    ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gainNode.gain.setValueAtTime(gainValue, ctx.currentTime);
  // Linear ramp down to prevent popping sound
  gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export function playSelectSound() {
  playTone(600, "triangle", 0.08, 0.15);
}

export function playClickSound() {
  playTone(400, "sine", 0.04, 0.1);
}

export function playSuccessSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0.12, now);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);
  gainNode.connect(ctx.destination);

  // Play a beautiful ascending major third arpeggio
  const osc1 = ctx.createOscillator();
  osc1.type = "sine";
  osc1.frequency.setValueAtTime(523.25, now); // C5
  osc1.connect(gainNode);

  const osc2 = ctx.createOscillator();
  osc2.type = "sine";
  osc2.frequency.setValueAtTime(659.25, now + 0.1); // E5
  osc2.connect(gainNode);

  const osc3 = ctx.createOscillator();
  osc3.type = "sine";
  osc3.frequency.setValueAtTime(783.99, now + 0.2); // G5
  osc3.connect(gainNode);

  osc1.start(now);
  osc1.stop(now + 0.3);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.35);
  osc3.start(now + 0.2);
  osc3.stop(now + 0.4);
}

export function playFailureSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = "sawtooth";
  // Slide frequency down for a traditional 'wrong' buzzer sound
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

  gainNode.gain.setValueAtTime(0.15, now);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start();
  osc.stop(now + 0.3);
}

export function playWinSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4, E4, G4, C5, E5, G5, C6
  
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
    
    gainNode.gain.setValueAtTime(0.1, now + idx * 0.08);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.4);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.4);
  });
}

export function playDrawSound() {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") ctx.resume();

  const now = ctx.currentTime;
  const notes = [392.00, 349.23, 311.13, 261.63]; // Descending G4, F4, Eb4, C4
  
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + idx * 0.12);
    
    gainNode.gain.setValueAtTime(0.08, now + idx * 0.12);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 0.5);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start(now + idx * 0.12);
    osc.stop(now + idx * 0.12 + 0.5);
  });
}
