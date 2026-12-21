// World Map Pixel-Art Cyberpunk Canvas Engine
// Renders the cyberpunk city, floating glowing platforms, energy paths,
// giant cyber brain monument, flying hover-cars, and the animated player avatar!

class WorldMapCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.animationId = null;
    this.time = 0;
    this.currentMissionId = 2; // Default starting on Mission 2 as shown in user screenshot
    this.targetMissionId = 2;
    this.playerX = 0;
    this.playerY = 0;
    this.playerTargetX = 0;
    this.playerTargetY = 0;
    this.isMoving = false;
    this.isCelebrating = false;
    this.celebrateTimer = 0;

    // Platform coordinates matching the curved pathway in the mockup
    // (Normalized coordinates 0..1, scaled on resize)
    this.rawPlatforms = [
      { id: 1, x: 0.22, y: 0.65, label: "Debugging Zone", name: "Syntax Error" },
      { id: 2, x: 0.38, y: 0.74, label: "Logic Error", name: "Logic Glitch" },
      { id: 3, x: 0.53, y: 0.62, label: "Runtime Error", name: "Matrix Loop" },
      { id: 4, x: 0.68, y: 0.54, label: "Code Detective", name: "Tower" },
      { id: 5, x: 0.78, y: 0.44, label: "Performance", name: "Core" },
      { id: 6, x: 0.88, y: 0.32, label: "Final Bug Boss", name: "Boss Citadel" }
    ];

    // Flying vehicles in the background
    this.vehicles = [
      { x: -50, y: 60, speed: 1.2, color: '#00f0ff', len: 14 },
      { x: 300, y: 110, speed: -0.8, color: '#ff0077', len: 18 },
      { x: 150, y: 40, speed: 0.6, color: '#ffcc00', len: 12 }
    ];

    // Background skyscrapers data
    this.buildings = [];
    this.generateCity();

    this.initEvents();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  generateCity() {
    this.buildings = [];
    const count = 28;
    for (let i = 0; i < count; i++) {
      const x = (i / count) * 600 - 20;
      const width = 16 + (i % 5) * 8;
      const height = 90 + ((i * 37) % 110);
      const colorType = i % 3;
      this.buildings.push({
        x,
        width,
        height,
        colorType,
        windows: Array.from({ length: 8 }, () => Math.random() > 0.4)
      });
    }
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.width = rect.width;
    this.height = Math.max(rect.height, 220);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.scale(dpr, dpr);

    // Update player position
    const currentPlatform = this.getPlatformCoords(this.currentMissionId);
    if (!this.isMoving) {
      this.playerX = currentPlatform.x;
      this.playerY = currentPlatform.y;
    }
  }

  getPlatformCoords(missionId) {
    const raw = this.rawPlatforms.find(p => p.id === missionId) || this.rawPlatforms[0];
    return {
      x: raw.x * this.width,
      y: raw.y * this.height,
      raw
    };
  }

  initEvents() {
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      // Check which platform was clicked
      for (const p of this.rawPlatforms) {
        const coords = this.getPlatformCoords(p.id);
        const dist = Math.hypot(clickX - coords.x, clickY - coords.y);
        if (dist < 26) {
          if (window.app) {
            window.app.selectMission(p.id);
          }
          break;
        }
      }
    });

    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      let hovering = false;

      for (const p of this.rawPlatforms) {
        const coords = this.getPlatformCoords(p.id);
        if (Math.hypot(mouseX - coords.x, mouseY - coords.y) < 26) {
          hovering = true;
          break;
        }
      }
      this.canvas.style.cursor = hovering ? 'pointer' : 'default';
    });
  }

  moveToMission(missionId) {
    this.targetMissionId = missionId;
    const target = this.getPlatformCoords(missionId);
    this.playerTargetX = target.x;
    this.playerTargetY = target.y;
    this.isMoving = true;
    if (window.soundEngine) {
      window.soundEngine.playSelect();
    }
  }

  celebrate() {
    this.isCelebrating = true;
    this.celebrateTimer = 90; // frames
  }

  start() {
    if (!this.animationId) {
      const loop = () => {
        this.update();
        this.draw();
        this.animationId = requestAnimationFrame(loop);
      };
      this.animationId = requestAnimationFrame(loop);
    }
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  update() {
    this.time += 0.04;

    // Move player towards target platform
    if (this.isMoving) {
      const dx = this.playerTargetX - this.playerX;
      const dy = this.playerTargetY - this.playerY;
      const dist = Math.hypot(dx, dy);

      if (dist < 3) {
        this.playerX = this.playerTargetX;
        this.playerY = this.playerTargetY;
        this.isMoving = false;
        this.currentMissionId = this.targetMissionId;
      } else {
        this.playerX += (dx / dist) * 4;
        this.playerY += (dy / dist) * 4;
      }
    }

    // Update flying vehicles
    this.vehicles.forEach(v => {
      v.x += v.speed;
      if (v.speed > 0 && v.x > this.width + 50) v.x = -50;
      if (v.speed < 0 && v.x < -50) v.x = this.width + 50;
    });

    if (this.celebrateTimer > 0) {
      this.celebrateTimer--;
      if (this.celebrateTimer === 0) {
        this.isCelebrating = false;
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // 1. Sky Gradient (Deep cyber blue/indigo)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, '#060718');
    skyGrad.addColorStop(0.5, '#0b112c');
    skyGrad.addColorStop(1, '#101a42');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Stars / Digital grid particles
    ctx.fillStyle = 'rgba(100, 220, 255, 0.4)';
    for (let i = 0; i < 30; i++) {
      const sx = (Math.sin(i * 99 + this.time * 0.1) * 0.5 + 0.5) * w;
      const sy = (Math.cos(i * 33 + this.time * 0.05) * 0.5 + 0.5) * (h * 0.6);
      const twinkle = Math.sin(this.time * 3 + i) > 0.3 ? 1.5 : 0.8;
      ctx.fillRect(sx, sy, twinkle, twinkle);
    }

    // 3. Cyber City Skyline (Distant background)
    ctx.fillStyle = '#0a0d24';
    this.buildings.forEach(b => {
      const bx = (b.x / 600) * w;
      const bw = (b.width / 600) * w;
      const bh = (b.height / 220) * h * 0.7;
      const by = h - bh - 20;

      ctx.fillStyle = b.colorType === 0 ? '#0b1230' : (b.colorType === 1 ? '#0e163b' : '#080c21');
      ctx.fillRect(bx, by, bw, bh);

      // Windows
      ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
      b.windows.forEach((win, widx) => {
        if (win && Math.sin(this.time + widx * 2 + b.x) > -0.2) {
          ctx.fillRect(bx + 3, by + 8 + widx * 8, Math.max(bw - 6, 2), 3);
        }
      });
    });

    // 4. Central Towering Cyber-Brain Monument
    this.drawBrainMonument(ctx, w * 0.55, h * 0.35);

    // 5. Flying Sky Vehicles
    this.vehicles.forEach(v => {
      ctx.fillStyle = v.color;
      ctx.shadowColor = v.color;
      ctx.shadowBlur = 6;
      ctx.fillRect(v.x, v.y, v.len, 3);
      // Vehicle trail
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.fillRect(v.x - v.speed * 4, v.y + 1, 4, 1);
      ctx.shadowBlur = 0;
    });

    // 6. Glowing Energy Circuit Path between platforms
    this.drawEnergyPath(ctx);

    // 7. Floating Platforms
    this.rawPlatforms.forEach((p, idx) => {
      const coords = this.getPlatformCoords(p.id);
      const mission = window.MISSIONS_DATA ? window.MISSIONS_DATA.find(m => m.id === p.id) : null;
      const isUnlocked = mission ? mission.unlocked : (p.id <= 2);
      const isCompleted = mission ? mission.completed : false;
      const isCurrent = this.currentMissionId === p.id;

      this.drawPlatform(ctx, coords.x, coords.y, p, isUnlocked, isCompleted, isCurrent);
    });

    // 8. Animated Player Character
    this.drawPlayer(ctx, this.playerX, this.playerY);
  }

  drawBrainMonument(ctx, cx, cy) {
    // Hologram Brain Temple Base
    ctx.fillStyle = '#101538';
    ctx.strokeStyle = '#8026ff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 38, cy + 30);
    ctx.lineTo(cx + 38, cy + 30);
    ctx.lineTo(cx + 26, cy - 10);
    ctx.lineTo(cx - 26, cy - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Holographic Glowing Brain at the Top
    const brainY = cy - 25 + Math.sin(this.time * 2) * 3;
    ctx.save();
    ctx.shadowColor = '#d946ef';
    ctx.shadowBlur = 12;

    // Glowing Hologram Dome
    ctx.fillStyle = 'rgba(168, 85, 247, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, brainY, 20, 0, Math.PI * 2);
    ctx.fill();

    // Brain lobes pixel-style
    ctx.fillStyle = '#ff60f0';
    // Left hemisphere
    ctx.beginPath();
    ctx.arc(cx - 6, brainY - 2, 8, 0, Math.PI * 2);
    ctx.arc(cx - 8, brainY + 5, 6, 0, Math.PI * 2);
    ctx.fill();
    // Right hemisphere
    ctx.beginPath();
    ctx.arc(cx + 6, brainY - 2, 8, 0, Math.PI * 2);
    ctx.arc(cx + 8, brainY + 5, 6, 0, Math.PI * 2);
    ctx.fill();

    // Brain wrinkles / neon circuitry
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 10, brainY);
    ctx.lineTo(cx - 4, brainY + 3);
    ctx.moveTo(cx + 10, brainY);
    ctx.lineTo(cx + 4, brainY + 3);
    ctx.stroke();

    ctx.restore();
  }

  drawEnergyPath(ctx) {
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 8;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -this.time * 18;

    ctx.beginPath();
    this.rawPlatforms.forEach((p, idx) => {
      const coords = this.getPlatformCoords(p.id);
      if (idx === 0) {
        ctx.moveTo(coords.x, coords.y);
      } else {
        // Smooth curved energy connection
        const prev = this.getPlatformCoords(this.rawPlatforms[idx - 1].id);
        const cpx = (prev.x + coords.x) / 2;
        const cpy = (prev.y + coords.y) / 2 - 12;
        ctx.quadraticCurveTo(cpx, cpy, coords.x, coords.y);
      }
    });
    ctx.stroke();
    ctx.restore();
  }

  drawPlatform(ctx, x, y, p, isUnlocked, isCompleted, isCurrent) {
    ctx.save();

    // Floating bob effect
    const bob = Math.sin(this.time * 2 + p.id) * 2;
    const py = y + bob;

    // Platform Base Shadow / Bottom
    ctx.fillStyle = '#0b1028';
    ctx.beginPath();
    ctx.ellipse(x, py + 8, 26, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Platform Body (3D Bevel)
    ctx.fillStyle = isCurrent ? '#1e3a6c' : '#141c42';
    ctx.strokeStyle = isCurrent ? '#00f0ff' : (isUnlocked ? '#6072ff' : '#33416b');
    ctx.lineWidth = isCurrent ? 2.5 : 1.5;

    ctx.beginPath();
    ctx.ellipse(x, py, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Platform Glowing Energy Ring
    if (isUnlocked) {
      ctx.shadowColor = isCurrent ? '#00f0ff' : '#8b5cf6';
      ctx.shadowBlur = isCurrent ? 12 : 5;
      ctx.strokeStyle = isCurrent ? '#38bdf8' : '#a855f7';
      ctx.beginPath();
      ctx.ellipse(x, py, 19, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Platform Center Icon / Status
    if (!isUnlocked) {
      // Draw Lock Icon
      this.drawLock(ctx, x, py - 4);
    } else if (isCompleted) {
      // Draw Gold Star
      this.drawStar(ctx, x, py - 4, 6);
    } else {
      // Draw Cyber dot / mission number
      ctx.fillStyle = isCurrent ? '#00ff88' : '#00f0ff';
      ctx.beginPath();
      ctx.arc(x, py - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Platform Label Badge (e.g. "Debugging Zone" for Mission 1 or Active)
    if (isCurrent || p.id === 1) {
      this.drawPlatformLabel(ctx, x, py - 24, p.label, isCurrent);
    }

    ctx.restore();
  }

  drawLock(ctx, x, y) {
    ctx.fillStyle = '#73809e';
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 1.2;

    // Lock Shackle
    ctx.beginPath();
    ctx.arc(x, y - 3, 3.5, Math.PI, 0, false);
    ctx.stroke();

    // Lock Body
    ctx.fillRect(x - 4, y - 2, 8, 7);
    ctx.strokeRect(x - 4, y - 2, 8, 7);

    // Keyhole
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x - 0.75, y, 1.5, 3);
  }

  drawStar(ctx, cx, cy, r) {
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(
        cx + r * Math.cos((18 + i * 72) * Math.PI / 180),
        cy - r * Math.sin((18 + i * 72) * Math.PI / 180)
      );
      ctx.lineTo(
        cx + (r / 2) * Math.cos((54 + i * 72) * Math.PI / 180),
        cy - (r / 2) * Math.sin((54 + i * 72) * Math.PI / 180)
      );
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPlatformLabel(ctx, x, y, text, isCurrent) {
    ctx.save();
    ctx.font = 'bold 9px "Press Start 2P", monospace, sans-serif';
    const textWidth = ctx.measureText(text).width;
    const pad = 6;

    // Badge Background
    ctx.fillStyle = isCurrent ? '#00f0ff' : '#ffffff';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;

    ctx.fillRect(x - textWidth / 2 - pad, y - 8, textWidth + pad * 2, 16);
    ctx.strokeRect(x - textWidth / 2 - pad, y - 8, textWidth + pad * 2, 16);

    // Badge Pointer Arrow
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 8);
    ctx.lineTo(x + 4, y + 8);
    ctx.lineTo(x, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = '#050714';
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 4);
    ctx.restore();
  }

  // Draw the animated pixel character (the boy in red hoodie/jacket with brown hair)
  drawPlayer(ctx, x, y) {
    ctx.save();
    const bob = this.isMoving ? Math.sin(this.time * 16) * 3 : Math.sin(this.time * 3) * 1.5;
    const celebrateJump = this.isCelebrating ? -Math.abs(Math.sin(this.time * 12) * 8) : 0;
    const charY = y - 18 + bob + celebrateJump;

    // Player Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pixel Character details (pixel block art scale)
    const px = x;
    const py = charY;

    // 1. Brown Hair
    ctx.fillStyle = '#45200c';
    ctx.fillRect(px - 6, py - 18, 12, 6);
    ctx.fillRect(px - 7, py - 16, 2, 5);
    ctx.fillRect(px + 5, py - 16, 2, 5);
    // Hair bangs
    ctx.fillRect(px - 4, py - 13, 3, 2);
    ctx.fillRect(px + 1, py - 13, 3, 2);

    // 2. Face (Peach skin tone)
    ctx.fillStyle = '#ffccaa';
    ctx.fillRect(px - 5, py - 13, 10, 7);

    // Eyes (Dark pixel eyes, blinking occasionally)
    const isBlinking = (Math.sin(this.time * 2) > 0.96);
    ctx.fillStyle = '#111827';
    if (!isBlinking) {
      ctx.fillRect(px - 3, py - 11, 2, 2);
      ctx.fillRect(px + 2, py - 11, 2, 2);
      // Eye reflection
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px - 3, py - 11, 1, 1);
      ctx.fillRect(px + 2, py - 11, 1, 1);
    } else {
      ctx.fillRect(px - 3, py - 10, 2, 1);
      ctx.fillRect(px + 2, py - 10, 2, 1);
    }

    // Smile / Expression
    ctx.fillStyle = '#d97706';
    if (this.isCelebrating) {
      // Big open grin
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(px - 2, py - 8, 4, 2);
    } else {
      ctx.fillRect(px - 1, py - 8, 3, 1);
    }

    // 3. Red Hoodie / Jacket
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px - 6, py - 6, 12, 9);
    // Darker zipper/seam
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(px - 1, py - 6, 2, 9);
    // White undershirt collar
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 2, py - 6, 4, 2);

    // Arms / Fist
    if (this.isCelebrating) {
      // Fist raised in victory!
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px + 6, py - 12, 3, 8);
      // Fist
      ctx.fillStyle = '#ffccaa';
      ctx.fillRect(px + 6, py - 14, 4, 4);
    } else {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px - 8, py - 5, 2, 6);
      ctx.fillRect(px + 6, py - 5, 2, 6);
    }

    // 4. Blue Jeans
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(px - 5, py + 3, 4, 6);
    ctx.fillRect(px + 1, py + 3, 4, 6);

    // 5. Red/White Sneakers
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 6, py + 9, 5, 3);
    ctx.fillRect(px + 1, py + 9, 5, 3);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(px - 6, py + 9, 4, 1);
    ctx.fillRect(px + 1, py + 9, 4, 1);

    ctx.restore();
  }
}

window.WorldMapCanvas = WorldMapCanvas;
