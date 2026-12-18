(() => {
  const DURATION = 20;
  const film = document.querySelector("#film");
  const playButton = document.querySelector("#play-button");
  const replayButton = document.querySelector("#replay-button");
  const playbackTime = document.querySelector("#playback-time");
  const progress = document.querySelector("#timeline-progress");
  const backgroundVideo = document.querySelector("#background-video");
  const subjectVideo = document.querySelector("#subject-video");
  const scenes = [
    { start: 0, end: 4, name: "busy" },
    { start: 4, end: 7, name: "pause" },
    { start: 7, end: 11, name: "product" },
    { start: 11, end: 16, name: "features" },
    { start: 16, end: 20, name: "end" },
  ];

  let startedAt = 0;
  let rafId = 0;
  let audioContext;
  let beatTimer;
  let lastBeat = -1;
  let ambience;

  document.querySelectorAll(".product-image").forEach((image) => {
    const showImage = () => image.parentElement.classList.add("has-image");
    if (image.complete && image.naturalWidth > 0) showImage();
    else image.addEventListener("load", showImage, { once: true });
  });

  function setScene(name) {
    film.dataset.scene = name;
  }

  function prepareVideo(video, playbackRate) {
    if (video.readyState === 0) return;
    video.playbackRate = playbackRate;
    video.play().catch(() => {
      // The CSS scene remains visible when optional footage cannot play.
    });
  }

  function startVideos() {
    prepareVideo(backgroundVideo, 2.2);
    prepareVideo(subjectVideo, 0.42);
  }

  function stopVideos() {
    backgroundVideo.pause();
    subjectVideo.pause();
  }

  backgroundVideo.addEventListener("canplay", () => {
    film.classList.add("has-background-video");
    if (film.dataset.scene !== "intro") prepareVideo(backgroundVideo, 2.2);
  });
  backgroundVideo.addEventListener("error", () => {
    film.classList.remove("has-background-video");
  });
  subjectVideo.addEventListener("canplay", () => {
    film.classList.add("has-subject-video");
    if (film.dataset.scene !== "intro") prepareVideo(subjectVideo, 0.42);
  });
  subjectVideo.addEventListener("error", () => {
    film.classList.remove("has-subject-video");
  });

  function tone(frequency, duration, type = "sine", volume = 0.07, delay = 0) {
    if (!audioContext) return;
    const now = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function makeNoise(duration = 1) {
    if (!audioContext) return;
    const length = Math.floor(audioContext.sampleRate * duration);
    const buffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();
    filter.type = "lowpass";
    filter.frequency.value = 850;
    const start = audioContext.currentTime;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.055, start + 0.1);
    gain.gain.setValueAtTime(0.055, start + 3.8);
    gain.gain.linearRampToValueAtTime(0.004, start + 4.3);
    gain.gain.setValueAtTime(0.004, start + 6.7);
    gain.gain.linearRampToValueAtTime(0.05, start + 7.2);
    gain.gain.setValueAtTime(0.05, start + 16);
    gain.gain.linearRampToValueAtTime(0.0001, start + duration);
    source.buffer = buffer;
    source.connect(filter).connect(gain).connect(audioContext.destination);
    source.start();
    source.stop(audioContext.currentTime + duration);
    ambience = source;
  }

  function startAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioContext = audioContext || new AudioContextClass();
    audioContext.resume();
    makeNoise(DURATION);
    lastBeat = -1;
    beatTimer = window.setInterval(() => {
      if (!audioContext || audioContext.state !== "running") return;
      const elapsed = (performance.now() - startedAt) / 1000;
      const beat = Math.floor(elapsed / 0.46);
      if (beat === lastBeat || elapsed >= DURATION) return;
      lastBeat = beat;
      const inPause = elapsed >= 4 && elapsed < 7;
      const finale = elapsed >= 16;
      if (!inPause) {
        tone(finale ? 94 : 72, finale ? 0.22 : 0.16, "sine", finale ? 0.12 : 0.07);
        if (beat % 2 === 1) tone(finale ? 440 : 330, 0.11, "triangle", finale ? 0.035 : 0.018);
      }
      if (beat === Math.floor(7 / 0.46)) {
        tone(960, 0.32, "sawtooth", 0.045);
        tone(48, 0.7, "sine", 0.16);
      }
    }, 60);
    window.setTimeout(() => {
      if (audioContext?.state === "running") {
        tone(155, 0.5, "sawtooth", 0.09);
        tone(52, 0.8, "sine", 0.14, 0.03);
      }
    }, 6900);
    window.setTimeout(() => {
      if (audioContext?.state === "running") {
        tone(523.25, 0.5, "sine", 0.045);
        tone(659.25, 0.7, "sine", 0.035, 0.12);
      }
    }, 17400);
  }

  function stopAudio() {
    window.clearInterval(beatTimer);
    if (ambience) {
      try {
        ambience.stop();
      } catch {
        // The ambience may already have reached its scheduled end.
      }
      ambience = null;
    }
  }

  function finish() {
    window.cancelAnimationFrame(rafId);
    setScene("end");
    playbackTime.textContent = "00:20";
    progress.style.width = "100%";
    stopVideos();
    stopAudio();
  }

  function tick(now) {
    const elapsed = Math.min((now - startedAt) / 1000, DURATION);
    const scene = scenes.find((item) => elapsed >= item.start && elapsed < item.end);
    if (scene && film.dataset.scene !== scene.name) setScene(scene.name);
    playbackTime.textContent = `00:${String(Math.floor(elapsed)).padStart(2, "0")}`;
    progress.style.width = `${(elapsed / DURATION) * 100}%`;
    if (elapsed >= DURATION) {
      finish();
      return;
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function play() {
    window.cancelAnimationFrame(rafId);
    startedAt = performance.now();
    setScene("busy");
    startVideos();
    startAudio();
    rafId = window.requestAnimationFrame(tick);
  }

  playButton.addEventListener("click", play);
  replayButton.addEventListener("click", play);
})();
