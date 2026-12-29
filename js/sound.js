// Sound only: makes the boom and fizz in code, so there are no audio files.
export function createSound() {
  let audio, fizzGain, noise;
  let muted = false;

  function playNoise(filterType, frequency, gain, loop = false) {
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    source.buffer = noise;
    source.loop = loop;
    filter.type = filterType;
    filter.frequency.value = frequency;
    source.connect(filter).connect(gain).connect(audio.destination);
    source.start();
  }

  return {
    // Browsers only allow sound after a tap, so call this from the Start button
    unlock() {
      if (audio) return;
      audio = new AudioContext();
      noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      fizzGain = audio.createGain();
      fizzGain.gain.value = 0;
      playNoise("highpass", 3000, fizzGain, true);
    },
    boom() {
      if (!audio || muted) return;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.8, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.7);
      playNoise("lowpass", 900, gain);
    },
    fizz(on) {
      if (fizzGain) fizzGain.gain.value = on && !muted ? 0.08 : 0;
    },
    toggleMute() {
      muted = !muted;
      if (muted) this.fizz(false);
      return muted;
    },
  };
}