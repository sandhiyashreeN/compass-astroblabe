(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    time: 0,
    pointer: { x: 0, y: 0, active: false },
    stars: [],
  };

  function createStars(count) {
    const stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        radius: Math.random() * 1.6 + 0.4,
        alpha: Math.random() * 0.6 + 0.2,
        twinkleSpeed: Math.random() * 1.5 + 0.5,
      });
    }
    return stars;
  }

  function resizeCanvas() {
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.width = window.innerWidth;
    state.height = window.innerHeight;

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function updatePointer(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    state.pointer.x = clientX - rect.left;
    state.pointer.y = clientY - rect.top;
    state.pointer.active = true;
  }

  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener("mouseleave", () => {
    state.pointer.active = false;
  });
  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    },
    { passive: true }
  );

  function drawBackground() {
    const cx = state.width / 2;
    const cy = state.height / 2;
    const maxRadius = Math.hypot(cx, cy);

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxRadius);
    grad.addColorStop(0, "#101b33");
    grad.addColorStop(1, "#050811");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, state.width, state.height);

    for (const star of state.stars) {
      const twinkle = 0.5 + 0.5 * Math.sin(state.time * star.twinkleSpeed + star.x * 10);
      ctx.fillStyle = `rgba(220, 235, 255, ${star.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(star.x * state.width, star.y * state.height, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAstrolabe() {
    const cx = state.width / 2;
    const cy = state.height / 2;
    const baseRadius = Math.min(state.width, state.height) * 0.28;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer brass ring
    ctx.strokeStyle = "rgba(218, 175, 92, 0.85)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Degree ticks
    ctx.save();
    ctx.rotate(state.time * 0.08);
    for (let i = 0; i < 36; i++) {
      const angle = (i * Math.PI * 2) / 36;
      const inner = i % 3 === 0 ? baseRadius * 0.86 : baseRadius * 0.92;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(240, 200, 120, 0.9)" : "rgba(218, 175, 92, 0.45)";
      ctx.lineWidth = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
      ctx.lineTo(Math.cos(angle) * baseRadius, Math.sin(angle) * baseRadius);
      ctx.stroke();
    }
    ctx.restore();

    // Inner counter-rotating ring
    ctx.save();
    ctx.rotate(-state.time * 0.15);
    ctx.strokeStyle = "rgba(130, 195, 255, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Compass needle pointing toward pointer or gently oscillating
    let needleAngle = Math.sin(state.time * 0.6) * 0.25 - Math.PI / 2;
    if (state.pointer.active) {
      needleAngle = Math.atan2(state.pointer.y - cy, state.pointer.x - cx);
    }

    ctx.save();
    ctx.rotate(needleAngle);

    // North tip
    ctx.fillStyle = "#e85d4a";
    ctx.beginPath();
    ctx.moveTo(baseRadius * 0.72, 0);
    ctx.lineTo(0, -baseRadius * 0.06);
    ctx.lineTo(0, baseRadius * 0.06);
    ctx.closePath();
    ctx.fill();

    // South tip
    ctx.fillStyle = "#d9e4f5";
    ctx.beginPath();
    ctx.moveTo(-baseRadius * 0.55, 0);
    ctx.lineTo(0, -baseRadius * 0.06);
    ctx.lineTo(0, baseRadius * 0.06);
    ctx.closePath();
    ctx.fill();

    // Center pivot
    ctx.fillStyle = "#f0c878";
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius * 0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    state.time += dt;

    drawBackground();
    drawAstrolabe();

    requestAnimationFrame(loop);
  }

  state.stars = createStars(90);
  resizeCanvas();
  requestAnimationFrame(loop);
})();
