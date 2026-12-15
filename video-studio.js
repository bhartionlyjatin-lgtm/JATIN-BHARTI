/* ==========================================================================
   CineVerse 3D — 3D Ambient Particle Field & HD 3D Video Studio + Exporter
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.CINEVERSE_DATA;

  // ========================================================================
  // 1. AMBIENT 3D PERSPECTIVE PARTICLE STARFIELD
  // ========================================================================
  function initAmbient3DParticles() {
    const canvas = document.getElementById("cinema3DCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = [];
    const COUNT = 85;
    let w = 0;
    let h = 0;
    let mouseX = 0;
    let mouseY = 0;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / (w || 1) - 0.5) * 80;
      mouseY = (e.clientY / (h || 1) - 0.5) * 60;
    });

    const palette = ["rgba(229,9,20,", "rgba(255,255,255,", "rgba(254,205,211,"];
    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 1800,
        y: (Math.random() - 0.5) * 1100,
        z: Math.random() * 1200 + 100,
        size: Math.random() * 2.2 + 0.8,
        speed: Math.random() * 1.3 + 0.6,
        color: palette[i % palette.length]
      });
    }

    function render() {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2 - mouseX;
      const cy = h / 2 - mouseY;
      const focal = 460;

      for (let i = 0; i < COUNT; i++) {
        const p = particles[i];
        p.z -= p.speed;
        if (p.z <= 40) {
          p.z = 1240;
          p.x = (Math.random() - 0.5) * 1800;
          p.y = (Math.random() - 0.5) * 1100;
        }

        const scale = focal / p.z;
        const sx = cx + p.x * scale;
        const sy = cy + p.y * scale;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const alpha = Math.min(0.85, (1 - p.z / 1240) * 0.9);
        const radius = Math.max(0.6, p.size * scale * 1.4);

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${alpha.toFixed(2)})`;
        ctx.fill();
      }
      requestAnimationFrame(render);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reducedMotion) {
      requestAnimationFrame(render);
    }
  }

  // ========================================================================
  // 2. 3D MOTION VIDEO STUDIO (CANVAS RENDERER + WEBM EXPORTER)
  // ========================================================================
  const studio = {
    modal: null,
    canvas: null,
    ctx: null,
    mode: "movie", // "movie" | "reel"
    movie: null,
    playing: true,
    progress: 0, // 0..1
    durationMs: 12000,
    lastFrameTime: 0,
    rafId: null,
    soundOn: false,
    audioCtx: null,
    audioNodes: null,
    audioDest: null,
    isRecording: false,
    posterCache: new Map()
  };

  function preloadPoster(src) {
    if (studio.posterCache.has(src)) {
      return studio.posterCache.get(src);
    }
    const img = new Image();
    img.src = src;
    studio.posterCache.set(src, img);
    return img;
  }

  function preloadAllPosters() {
    [...DATA.nowShowing, ...DATA.comingSoon].forEach((m) => preloadPoster(m.poster));
  }

  function formatTimecode(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mins = String(Math.floor(s / 60)).padStart(2, "0");
    const rem = String(s % 60).padStart(2, "0");
    return `${mins}:${rem}`;
  }

  function startAmbientAudio() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!studio.audioCtx) {
        studio.audioCtx = new AudioCtx();
      }
      if (studio.audioCtx.state === "suspended") {
        studio.audioCtx.resume();
      }
      if (studio.audioNodes) return;

      const ctx = studio.audioCtx;
      const master = ctx.createGain();
      master.gain.value = 0.14;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;

      const osc1 = ctx.createOscillator();
      osc1.type = "sawtooth";
      osc1.frequency.value = 55; // A1 sub cinema bass

      const osc2 = ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.value = 110; // A2

      const osc3 = ctx.createOscillator();
      osc3.type = "sine";
      osc3.frequency.value = 164.81; // E3 fifth shimmer

      osc1.connect(filter);
      osc2.connect(filter);
      osc3.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      studio.audioDest = ctx.createMediaStreamDestination();
      master.connect(studio.audioDest);

      osc1.start();
      osc2.start();
      osc3.start();
      studio.audioNodes = { osc1, osc2, osc3, master, filter };
    } catch {
      // Ignore audio restrictions
    }
  }

  function stopAmbientAudio() {
    if (!studio.audioNodes) return;
    try {
      studio.audioNodes.osc1.stop();
      studio.audioNodes.osc2.stop();
      studio.audioNodes.osc3.stop();
    } catch {
      // Ignore
    }
    studio.audioNodes = null;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw3DFloorAndBeams(ctx, W, H, t, accent) {
    // Deep ruby-obsidian backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.36, 40, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, "#4C0D16");
    bg.addColorStop(0.55, "#160A0E");
    bg.addColorStop(1, "#060507");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Volumetric projector beams (Ruby Red & Crisp White)
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const angle = Math.sin(t * Math.PI * 2 + i * 2.1) * 0.25;
      ctx.save();
      ctx.translate(W * (0.25 + i * 0.25), -40);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 0, H * 0.9);
      beam.addColorStop(0, i === 1 ? "rgba(255, 255, 255, 0.22)" : "rgba(229, 9, 20, 0.24)");
      beam.addColorStop(1, "rgba(7, 6, 9, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(30, 0);
      ctx.lineTo(220, H);
      ctx.lineTo(-220, H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 3D perspective floor grid (White & Ruby Red)
    const horizonY = H * 0.68;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    for (let i = -10; i <= 10; i++) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + i * 48, horizonY);
      ctx.lineTo(W / 2 + i * 260, H);
      ctx.stroke();
    }

    const zOffset = (t * 8) % 1;
    for (let j = 0; j < 10; j++) {
      const depth = ((j + zOffset) / 10);
      const y = horizonY + Math.pow(depth, 1.8) * (H - horizonY);
      ctx.strokeStyle = `rgba(229, 9, 20, ${(0.08 + depth * 0.3).toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // Floating 3D dust motes (Ruby & Pearl White)
    ctx.save();
    for (let k = 0; k < 42; k++) {
      const seed = k * 137.5;
      const px = ((seed * 3.1 + t * (120 + (k % 5) * 40)) % (W + 80)) - 40;
      const py = ((seed * 1.9 + Math.sin(t * Math.PI * 2 + k) * 45) % H + H) % H;
      const r = 1.2 + (k % 3) * 0.9;
      ctx.fillStyle = k % 3 === 0 ? "rgba(229,9,20,0.72)" : "rgba(255,255,255,0.62)";
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw3DPosterCard(ctx, img, cx, cy, w, h, tiltAngle, glowColor, glarePos) {
    ctx.save();
    ctx.translate(cx, cy);
    // Simulate 3D Y-rotation foreshortening + slight vertical tilt
    const scaleX = Math.cos(tiltAngle);
    const skewY = Math.sin(tiltAngle) * 0.14;
    ctx.transform(scaleX, skewY, 0, 1, 0, 0);

    // Shadow & neon rim glow
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 18;

    drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 22);
    ctx.fillStyle = "#15192B";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.save();
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      ctx.fillStyle = "#1B213A";
      ctx.fillRect(-w / 2, -h / 2, w, h);
    }

    // Specular 3D glossy glare sweep
    const gx = -w / 2 + glarePos * w * 1.6 - w * 0.3;
    const glare = ctx.createLinearGradient(gx - 80, -h / 2, gx + 80, h / 2);
    glare.addColorStop(0, "rgba(255,255,255,0)");
    glare.addColorStop(0.5, "rgba(255,255,255,0.28)");
    glare.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = glare;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();

    // Metallic border
    drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 22);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.stroke();

    ctx.restore();
  }

  function renderMovieTrailerFrame(ctx, W, H, t) {
    const movie = studio.movie || DATA.nowShowing[0];
    const accent = movie.accent || "#E50914";
    draw3DFloorAndBeams(ctx, W, H, t, accent);

    // Orbiting 3D halo ring behind poster
    ctx.save();
    ctx.translate(W * 0.72, H * 0.5);
    ctx.rotate(t * Math.PI * 2 * 0.25);
    ctx.scale(1, 0.38);
    ctx.beginPath();
    ctx.arc(0, 0, 235, 0, Math.PI * 2);
    ctx.strokeStyle = `${accent}66`;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    // Main 3D levitating poster on the right
    const img = preloadPoster(movie.poster);
    const tilt = Math.sin(t * Math.PI * 2) * 0.34;
    const floatY = Math.sin(t * Math.PI * 4) * 14;
    const zoom = 0.96 + Math.sin(t * Math.PI) * 0.08;
    const glarePos = (t * 1.6) % 1;

    draw3DPosterCard(
      ctx,
      img,
      W * 0.72,
      H * 0.49 + floatY,
      290 * zoom,
      435 * zoom,
      tilt,
      accent,
      glarePos
    );

    // Left kinetic cinema typography
    ctx.save();
    const slideIn = Math.min(1, t * 5);
    const xBase = 76 - (1 - slideIn) * 40;
    ctx.globalAlpha = slideIn;

    // Eyebrow pill (Ruby Red & White)
    ctx.fillStyle = "rgba(229, 9, 20, 0.34)";
    drawRoundedRect(ctx, xBase, 118, 340, 34, 17);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 14px 'JetBrains Mono', monospace";
    ctx.fillText(`CINEVERSE 3D • ${movie.releaseDate.toUpperCase()}`, xBase + 18, 140);

    // Title wrapping
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 50px 'Space Grotesk', sans-serif";
    const words = movie.title.split(" ");
    let line = "";
    let y = 212;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > 520 && i > 0) {
        ctx.fillText(line.trim(), xBase, y);
        line = words[i] + " ";
        y += 58;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), xBase, y);

    // Tagline
    ctx.fillStyle = "#F5C518";
    ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(movie.tagline, xBase, y + 48);

    // Rating & formats strip
    const badgeY = y + 92;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, xBase, badgeY, 138, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#09070B";
    ctx.font = "700 18px 'Space Grotesk', sans-serif";
    ctx.fillText(`★ ${movie.rating} / 10`, xBase + 18, badgeY + 26);

    ctx.fillStyle = "rgba(229, 9, 20, 0.35)";
    drawRoundedRect(ctx, xBase + 154, badgeY, 270, 40, 10);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "600 16px 'JetBrains Mono', monospace";
    ctx.fillText(movie.formats.join(" • "), xBase + 172, badgeY + 26);

    // Cast & Director rotating callout
    ctx.fillStyle = "#D4CED6";
    ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`Directed by ${movie.director}`, xBase, badgeY + 86);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(`Starring: ${movie.cast.slice(0, 3).join(" • ")}`, xBase, badgeY + 116);

    // Animated progress CTA bar at bottom left (Ruby Red + Crisp White)
    ctx.fillStyle = "#E50914";
    drawRoundedRect(ctx, xBase, H - 108, 300, 48, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 18px 'Space Grotesk', sans-serif";
    ctx.fillText("BOOK SEATS IN 3D NOW →", xBase + 26, H - 78);

    ctx.restore();
  }

  function renderShowreelFrame(ctx, W, H, t) {
    const allMovies = [...DATA.nowShowing, ...DATA.comingSoon];
    const total = allMovies.length;
    const rawIdx = t * total;
    const idx = Math.floor(rawIdx) % total;
    const localT = rawIdx - Math.floor(rawIdx);
    const active = allMovies[idx];

    draw3DFloorAndBeams(ctx, W, H, t, active.accent || "#E50914");

    // Draw 3D carousel of 3 visible posters sweeping across stage
    const prevIdx = (idx - 1 + total) % total;
    const nextIdx = (idx + 1) % total;
    const shift = Math.sin(localT * Math.PI) * 18;

    draw3DPosterCard(
      ctx,
      preloadPoster(allMovies[prevIdx].poster),
      W * 0.22 - shift,
      H * 0.45,
      190,
      285,
      0.55,
      "rgba(0,0,0,0.6)",
      0.2
    );

    draw3DPosterCard(
      ctx,
      preloadPoster(allMovies[nextIdx].poster),
      W * 0.78 + shift,
      H * 0.45,
      190,
      285,
      -0.55,
      "rgba(0,0,0,0.6)",
      0.8
    );

    const centerTilt = (localT - 0.5) * 0.48;
    const centerZoom = 1 + Math.sin(localT * Math.PI) * 0.08;
    draw3DPosterCard(
      ctx,
      preloadPoster(active.poster),
      W * 0.5,
      H * 0.43,
      260 * centerZoom,
      390 * centerZoom,
      centerTilt,
      active.accent || "#E50914",
      localT
    );

    // Top banner
    ctx.fillStyle = "#F5C518";
    ctx.font = "700 15px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(
      `CINEVERSE 3D • DECEMBER 2026 LINEUP (${idx + 1}/${total})`,
      W / 2,
      48
    );

    // Bottom title bar
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 36px 'Space Grotesk', sans-serif";
    ctx.fillText(active.title, W / 2, H - 72);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(
      `${active.languages.join(" / ")}  •  ${active.formats.join(" • ")}  •  ${active.releaseDate}`,
      W / 2,
      H - 36
    );
    ctx.textAlign = "left";
  }

  function renderStudioFrame(now) {
    if (!studio.canvas || !studio.ctx) return;
    if (!studio.lastFrameTime) studio.lastFrameTime = now;
    const dt = now - studio.lastFrameTime;
    studio.lastFrameTime = now;

    if (studio.playing) {
      studio.progress = (studio.progress + dt / studio.durationMs) % 1;
    }

    const W = studio.canvas.width;
    const H = studio.canvas.height;
    studio.ctx.clearRect(0, 0, W, H);

    if (studio.mode === "reel") {
      renderShowreelFrame(studio.ctx, W, H, studio.progress);
    } else {
      renderMovieTrailerFrame(studio.ctx, W, H, studio.progress);
    }

    const totalSec = studio.durationMs / 1000;
    const currSec = studio.progress * totalSec;
    const timecode = document.getElementById("videoTimecode");
    const scrubber = document.getElementById("videoScrubber");
    if (timecode) {
      timecode.textContent = `${formatTimecode(currSec)} / ${formatTimecode(totalSec)}`;
    }
    if (scrubber && document.activeElement !== scrubber) {
      scrubber.value = String(Math.round(studio.progress * 1000));
    }

    if (!studio.modal.classList.contains("hidden")) {
      studio.rafId = requestAnimationFrame(renderStudioFrame);
    }
  }

  function updatePlayButtonIcon() {
    const icon = document.getElementById("videoPlayIcon");
    if (!icon) return;
    icon.innerHTML = studio.playing
      ? '<path d="M6 4h4v16H6zm8 0h4v16h-4z" />'
      : '<path d="M8 5v14l11-7z" />';
  }

  function export3DVideo() {
    if (studio.isRecording || !studio.canvas) return;
    if (typeof studio.canvas.captureStream !== "function" || typeof MediaRecorder === "undefined") {
      window.CINEVERSE_TOAST?.("Your browser does not support WebM video recording.");
      return;
    }

    const exportBtn = document.getElementById("exportVideoBtn");
    const recBadge = document.getElementById("recordingIndicator");
    studio.isRecording = true;
    studio.playing = true;
    studio.progress = 0;
    updatePlayButtonIcon();
    if (exportBtn) {
      exportBtn.disabled = true;
      exportBtn.textContent = "Rendering 3D Video...";
    }
    if (recBadge) recBadge.classList.remove("hidden");

    const stream = studio.canvas.captureStream(30);
    if (studio.soundOn && studio.audioDest) {
      studio.audioDest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
    }

    const mimeCandidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";

    const chunks = [];
    const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = studio.mode === "reel"
        ? "CineVerse-3D-2026-Showreel"
        : `${(studio.movie?.id || "trailer")}-3D-Trailer`;
      a.href = url;
      a.download = `${slug}.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      studio.isRecording = false;
      if (exportBtn) {
        exportBtn.disabled = false;
        exportBtn.textContent = "Make & Download Video (.webm)";
      }
      if (recBadge) recBadge.classList.add("hidden");
      window.CINEVERSE_TOAST?.("3D Video rendered and downloaded (.webm)!");
    };

    // Record one crisp 8-second HD clip (or full trailer loop)
    const clipMs = studio.mode === "reel" ? 9000 : 7500;
    recorder.start(250);
    window.CINEVERSE_TOAST?.("Recording 3D animation into HD .webm video...");
    setTimeout(() => {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    }, clipMs);
  }

  function openVideoStudio(movie, mode = "movie") {
    studio.movie = movie || DATA.nowShowing[0];
    studio.mode = mode;
    studio.durationMs = mode === "reel" ? 18000 : 12000;
    studio.progress = 0;
    studio.playing = true;
    studio.lastFrameTime = 0;

    const modeMovieBtn = document.getElementById("modeMovieBtn");
    const modeReelBtn = document.getElementById("modeReelBtn");
    const titleEl = document.getElementById("videoStudioTitle");

    if (modeMovieBtn && modeReelBtn) {
      modeMovieBtn.classList.toggle("active", mode === "movie");
      modeReelBtn.classList.toggle("active", mode === "reel");
    }
    if (titleEl) {
      titleEl.textContent = mode === "reel"
        ? "2026 Cinema Mega Showreel (3D)"
        : `${studio.movie.title} — 3D Motion Trailer`;
    }

    updatePlayButtonIcon();
    studio.modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    cancelAnimationFrame(studio.rafId);
    studio.rafId = requestAnimationFrame(renderStudioFrame);
  }

  function closeVideoStudio() {
    studio.modal.classList.add("hidden");
    cancelAnimationFrame(studio.rafId);
    stopAmbientAudio();
    studio.soundOn = false;
    const soundBtn = document.getElementById("videoSoundBtn");
    if (soundBtn) soundBtn.textContent = "Sound: Off";
    document.body.style.overflow = "";
  }

  function initVideoStudio() {
    studio.modal = document.getElementById("videoModal");
    studio.canvas = document.getElementById("videoStudioCanvas");
    if (!studio.modal || !studio.canvas) return;
    studio.ctx = studio.canvas.getContext("2d");

    preloadAllPosters();

    document.getElementById("closeVideoModal")?.addEventListener("click", closeVideoStudio);
    studio.modal.addEventListener("click", (e) => {
      if (e.target === studio.modal) closeVideoStudio();
    });

    document.getElementById("videoPlayPauseBtn")?.addEventListener("click", () => {
      studio.playing = !studio.playing;
      updatePlayButtonIcon();
    });

    document.getElementById("videoRestartBtn")?.addEventListener("click", () => {
      studio.progress = 0;
      studio.playing = true;
      updatePlayButtonIcon();
    });

    document.getElementById("videoScrubber")?.addEventListener("input", (e) => {
      studio.progress = Number(e.target.value) / 1000;
    });

    document.getElementById("modeMovieBtn")?.addEventListener("click", () => {
      openVideoStudio(studio.movie || DATA.nowShowing[0], "movie");
    });

    document.getElementById("modeReelBtn")?.addEventListener("click", () => {
      openVideoStudio(studio.movie || DATA.nowShowing[0], "reel");
    });

    document.getElementById("videoSoundBtn")?.addEventListener("click", (e) => {
      studio.soundOn = !studio.soundOn;
      if (studio.soundOn) {
        startAmbientAudio();
        e.currentTarget.textContent = "Sound: On";
      } else {
        stopAmbientAudio();
        e.currentTarget.textContent = "Sound: Off";
      }
    });

    document.getElementById("exportVideoBtn")?.addEventListener("click", export3DVideo);
  }

  initAmbient3DParticles();
  initVideoStudio();

  window.CINEVERSE_VIDEO = {
    openMovieTrailer: (movie) => openVideoStudio(movie, "movie"),
    openMegaShowreel: () => openVideoStudio(DATA.nowShowing[0], "reel"),
    close: closeVideoStudio,
    isOpen: () => studio.modal && !studio.modal.classList.contains("hidden")
  };
})();
