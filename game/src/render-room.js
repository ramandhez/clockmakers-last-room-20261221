import { W, H, PALETTE, HOTSPOTS } from './config.js';

export function drawRoom(ctx, state, t) {
  // 1. Walls & Background
  ctx.fillStyle = PALETTE.wallTop;
  ctx.fillRect(0, 0, W, 60);

  const gradWall = ctx.createLinearGradient(0, 60, 0, 520);
  gradWall.addColorStop(0, '#1b2430');
  gradWall.addColorStop(1, '#111720');
  ctx.fillStyle = gradWall;
  ctx.fillRect(0, 60, W, 460);

  // Wainscot / Trim
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 480, W, 40);
  ctx.fillStyle = PALETTE.trim;
  ctx.fillRect(0, 515, W, 5);

  // 2. Floor
  const gradFloor = ctx.createLinearGradient(0, 520, 0, 640);
  gradFloor.addColorStop(0, '#362418');
  gradFloor.addColorStop(1, '#21150e');
  ctx.fillStyle = gradFloor;
  ctx.fillRect(0, 520, W, 120);

  // Floor plank lines
  ctx.strokeStyle = PALETTE.floorLine;
  ctx.lineWidth = 1.5;
  for (let y = 540; y < 640; y += 20) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 3. Window (Moonlit)
  ctx.fillStyle = '#141b24';
  ctx.fillRect(250, 110, 170, 270);
  ctx.fillStyle = '#1a2636';
  ctx.fillRect(255, 115, 160, 260);

  // Stars & Moon in window
  ctx.fillStyle = '#f0f6fc';
  ctx.fillRect(280, 140, 2, 2);
  ctx.fillRect(360, 180, 3, 3);
  ctx.fillRect(310, 220, 2, 2);
  ctx.beginPath();
  ctx.arc(360, 150, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#e3f2fd';
  ctx.fill();

  // Curtains
  ctx.fillStyle = '#2d3748';
  ctx.beginPath();
  ctx.moveTo(250, 110);
  ctx.lineTo(285, 110);
  ctx.lineTo(270, 380);
  ctx.lineTo(250, 380);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(420, 110);
  ctx.lineTo(385, 110);
  ctx.lineTo(400, 380);
  ctx.lineTo(420, 380);
  ctx.fill();

  // 4. Bookshelf (Left: x40..220, y110..520)
  ctx.fillStyle = '#26170d';
  ctx.fillRect(40, 110, 180, 410);
  ctx.fillStyle = '#332115';
  ctx.fillRect(45, 115, 170, 400);

  // Shelves & books
  for (let sy = 190; sy < 500; sy += 80) {
    ctx.fillStyle = '#1d120a';
    ctx.fillRect(45, sy, 170, 10);
    // Colored book spines
    const colors = ['#8b0000', '#104e8b', '#006400', '#cd6600', '#483d8b', '#8b2500'];
    let bx = 52;
    for (let i = 0; i < 7; i++) {
      const bw = 14 + ((i * 3) % 8);
      const bh = 55;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(bx, sy - bh, bw, bh);
      bx += bw + 3;
    }
  }

  // 5. Vent (x240..330, y430..500)
  ctx.fillStyle = '#111';
  ctx.fillRect(240, 430, 90, 70);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 430, 90, 70);
  // Vent slats
  ctx.strokeStyle = '#555';
  for (let vx = 250; vx < 320; vx += 12) {
    ctx.beginPath();
    ctx.moveTo(vx, 435);
    ctx.lineTo(vx, 495);
    ctx.stroke();
  }
  if (state.ventOpen) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(245, 435, 80, 60);
    if (!state.hasCrank) {
      // Draw crank glint / handle inside
      ctx.fillStyle = PALETTE.silver;
      ctx.fillRect(265, 455, 40, 12);
      drawGlint(ctx, 285, 461, t);
    }
  }

  // 6. Clock (x560..660, y110..230)
  ctx.fillStyle = '#3d2314';
  ctx.beginPath();
  ctx.arc(610, 170, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#fdfbf7';
  ctx.beginPath();
  ctx.arc(610, 170, 48, 0, Math.PI * 2);
  ctx.fill();

  // Clock hands showing 7:42
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(610, 170);
  ctx.lineTo(592, 185); // Hour hand for 7
  ctx.moveTo(610, 170);
  ctx.lineTo(630, 140); // Minute hand for 42 mins (approx 8.4 on clock)
  ctx.stroke();

  // Pendulum box below clock
  ctx.fillStyle = '#26170d';
  ctx.fillRect(595, 225, 30, 160);
  ctx.strokeStyle = PALETTE.brass;
  ctx.strokeRect(595, 225, 30, 160);
  // Swinging pendulum bob
  const pendX = 610 + Math.sin(t * 0.003) * 15;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(610, 225);
  ctx.lineTo(pendX, 355);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(pendX, 355, 10, 0, Math.PI * 2);
  ctx.fill();

  // 7. Painting & Safe (x700..880, y120..300)
  const paintOffset = state.paintingMoved ? 110 : 0;
  // Wall Safe (behind painting)
  ctx.fillStyle = '#1c2128';
  ctx.fillRect(710, 130, 140, 160);
  ctx.strokeStyle = PALETTE.silver;
  ctx.lineWidth = 3;
  ctx.strokeRect(710, 130, 140, 160);
  // Safe Dial wheels
  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(780, 210, 35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.safeOpen ? 'OPEN' : 'SAFE', 780, 214);

  // Painting frame (slides right when moved)
  ctx.save();
  ctx.translate(paintOffset, 0);
  ctx.fillStyle = '#4a2f1d';
  ctx.fillRect(700, 120, 180, 180);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(712, 132, 156, 156);
  // Canvas art: Moon, star, sun abstract
  ctx.fillStyle = '#f6e05e'; // Sun
  ctx.beginPath();
  ctx.arc(750, 180, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2e8f0'; // Moon crescent
  ctx.beginPath();
  ctx.arc(820, 180, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e3a5f';
  ctx.beginPath();
  ctx.arc(826, 176, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e05e'; // Star
  ctx.beginPath();
  ctx.arc(785, 240, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 8. Desk & Drawer (x430..700, y400..540)
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(430, 420, 270, 120);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(435, 415, 260, 12); // Desk top

  // Drawer
  ctx.fillStyle = '#2b180f';
  ctx.fillRect(470, 460, 140, 50);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(470, 460, 140, 50);
  // Drawer pull handle
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(530, 480, 20, 6);

  if (state.drawerOpen) {
    // Open drawer interior
    ctx.fillStyle = '#190e08';
    ctx.fillRect(475, 465, 130, 40);
    if (!state.hasScrewdriver || !state.hasNote) {
      ctx.fillStyle = PALETTE.silver;
      ctx.fillRect(490, 478, 45, 10); // Screwdriver
      ctx.fillStyle = '#fdfbf7';
      ctx.fillRect(550, 476, 25, 16); // Note
      drawGlint(ctx, 510, 483, t);
    }
  }

  // Desk Lamp glow
  ctx.fillStyle = 'rgba(255, 215, 0, 0.15);';
  ctx.beginPath();
  ctx.arc(630, 415, 60, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(625, 385, 10, 30);
  ctx.beginPath();
  ctx.arc(630, 385, 15, Math.PI, 0);
  ctx.fill();

  // 9. Potted Plant (x900..970, y420..530)
  ctx.fillStyle = '#b85d34';
  ctx.beginPath();
  ctx.moveTo(905, 450);
  ctx.lineTo(965, 450);
  ctx.lineTo(955, 530);
  ctx.lineTo(915, 530);
  ctx.fill();
  // Fern leaves
  ctx.fillStyle = '#2e7d32';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(935 + (i - 2) * 12, 430 - Math.abs(i - 2) * 5, 18, 35, (i - 2) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 10. Patterned Rug (x380..820, y545..625)
  ctx.fillStyle = PALETTE.rug;
  ctx.fillRect(380, 545, 440, 80);
  ctx.strokeStyle = PALETTE.rugBorder;
  ctx.lineWidth = 4;
  ctx.strokeRect(380, 545, 440, 80);
  // Rug pattern lines
  ctx.strokeStyle = '#7d3c3c';
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 553, 420, 64);

  // Lifted rug corner (hiding small key)
  if (!state.hasSmallKey) {
    ctx.fillStyle = '#8b3a3a';
    ctx.beginPath();
    ctx.moveTo(380, 545);
    ctx.lineTo(430, 545);
    ctx.lineTo(380, 595);
    ctx.fill();
    // Key glint under rug
    if (state.rugLifted) {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(400, 565, 6, 0, Math.PI * 2);
      ctx.fill();
      drawGlint(ctx, 400, 565, t);
    }
  }

  // 11. Door on Right (x1020..1210, y110..560)
  const doorOpen = state.escaped;
  if (doorOpen) {
    // Warm light beam through open door
    ctx.fillStyle = 'rgba(255, 230, 150, 0.35)';
    ctx.beginPath();
    ctx.moveTo(1020, 110);
    ctx.lineTo(1250, 80);
    ctx.lineTo(1250, 600);
    ctx.lineTo(1020, 560);
    ctx.fill();
  }

  ctx.fillStyle = doorOpen ? '#2a1a10' : '#4a2f1d';
  ctx.fillRect(1020, 110, 190, 450);
  ctx.strokeStyle = '#23150b';
  ctx.lineWidth = 6;
  ctx.strokeRect(1020, 110, 190, 450);

  // Door Panelling
  ctx.strokeStyle = '#382214';
  ctx.lineWidth = 3;
  ctx.strokeRect(1040, 130, 70, 190);
  ctx.strokeRect(1120, 130, 70, 190);
  ctx.strokeRect(1040, 340, 150, 200);

  // THREE LOCKS on Door
  // 1. Brass Padlock
  ctx.fillStyle = state.padlockOpen ? PALETTE.green : PALETTE.red;
  ctx.fillRect(1050, 280, 50, 50);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.padlockOpen ? 'OPEN' : 'PADLOCK', 1075, 310);

  // 2. Digital Keypad
  ctx.fillStyle = state.keypadOpen ? PALETTE.green : PALETTE.amber;
  ctx.fillRect(1120, 270, 60, 70);
  ctx.fillStyle = '#000';
  ctx.fillRect(1128, 278, 44, 22);
  ctx.fillStyle = PALETTE.green;
  ctx.font = 'bold 14px monospace';
  ctx.fillText(state.keypadOpen ? 'OPEN' : (state.keypadEntry || '742?'), 1150, 294);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('KEYPAD', 1150, 332);

  // 3. Chain Bolt
  ctx.fillStyle = state.chainOpen ? PALETTE.green : PALETTE.red;
  ctx.fillRect(1040, 380, 140, 35);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(state.chainOpen ? 'CHAIN: UNLOCKED' : 'CHAIN BOLT: LOCKED', 1110, 402);

  // 12. Hover Highlight & Label
  if (state.hover && !state.panel && !state.showTitle && !state.escaped) {
    const hs = HOTSPOTS.find(h => h.id === state.hover);
    if (hs) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(hs.x, hs.y, hs.w, hs.h);

      // Label tooltip
      ctx.fillStyle = 'rgba(13, 17, 23, 0.9)';
      ctx.fillRect(hs.x, hs.y - 28, hs.label.length * 8 + 16, 24);
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 1;
      ctx.strokeRect(hs.x, hs.y - 28, hs.label.length * 8 + 16, 24);

      ctx.fillStyle = PALETTE.text;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(hs.label, hs.x + 8, hs.y - 12);
    }
  }

  // Untaken item glints
  if (!state.hasSmallKey && state.rugLifted) {
    drawGlint(ctx, 400, 565, t);
  }
}

function drawGlint(ctx, x, y, t) {
  const scale = 0.8 + Math.sin(t * 0.008) * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(2, -2);
  ctx.lineTo(8, 0);
  ctx.lineTo(2, 2);
  ctx.lineTo(0, 8);
  ctx.lineTo(-2, 2);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-2, -2);
  ctx.fill();
  ctx.restore();
}
