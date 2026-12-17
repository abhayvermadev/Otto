/**
 * Soundscape engine for soothing ambient noise (gentle rain, stream, brown noise, singing bowl).
 */
class SoundscapeEngine {
  private audioCtx: AudioContext | null = null;
  private currentSource: AudioNode | null = null;
  private isPlayingState = false;

  private initContext() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
  }

  public isPlaying(): boolean {
    return this.isPlayingState;
  }

  public play(type: 'rain' | 'stream' | 'brown' | 'bowl' = 'rain') {
    this.stop();
    this.initContext();
    if (!this.audioCtx) return;

    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    try {
      const bufferSize = this.audioCtx.sampleRate * 2;
      const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.5;
      }

      const whiteNoise = this.audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = type === 'rain' ? 800 : type === 'stream' ? 1200 : 400;

      const gain = this.audioCtx.createGain();
      gain.gain.value = 0.04;

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      whiteNoise.start();
      this.currentSource = whiteNoise;
      this.isPlayingState = true;
    } catch (e) {
      console.warn('Could not start soundscape:', e);
    }
  }

  public stop() {
    if (this.currentSource) {
      try {
        (this.currentSource as AudioBufferSourceNode).stop();
        this.currentSource.disconnect();
      } catch {
        // Ignored
      }
      this.currentSource = null;
    }
    this.isPlayingState = false;
  }
}

export const soundscapeEngine = new SoundscapeEngine();
