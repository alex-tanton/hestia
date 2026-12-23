/**
 * Sensory feedback helper: synthesized Web Audio chime + haptic vibration.
 * Zero external audio assets, 100% offline reliability (D-20).
 */
export function triggerScanSuccessFeedback(): void {
  // 1. Synthesize Web Audio chime
  try {
    const win = window as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Harmonic pleasant dual-frequency bell tone: 1046.5Hz (C6) decaying to 1318.5Hz (E6) over 120ms
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1318.5, ctx.currentTime + 0.12);

      // Gain: 0.25 at currentTime, decay to 0.001 at currentTime + 0.20s
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.2);
      osc.onended = () => {
        void ctx.close();
      };
    }
  } catch {
    // Graceful fallback if AudioContext is blocked by browser policy
  }

  // 2. Trigger haptic vibration (50ms pulse)
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  } catch {
    // Graceful fallback for non-vibrating devices
  }
}
