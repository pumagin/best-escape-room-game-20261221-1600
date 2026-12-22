// room-art.js — the lodge itself, drawn fresh every frame with canvas paths.
// One room in a single frame: rain window, ferry timetable, corkboard, desk,
// and the door with its three locks. Palette: ink-teal walls against the
// amber of the desk lamp — the unease is in that contrast.

import { GEO, FRAME, ROOM_BOTTOM } from "./geometry.js";

export const PALETTE = {
  ink: "#0d2129", wallTop: "#1b3d47", wallLow: "#122c35",
  brass: "#c9973f", brassLight: "#e8c476", amber: "#ffb45e",
  paper: "#f2e4c4", paperDim: "#d9c69c", red: "#a03a2c",
  doorWood: "#5a2e26", deskWood: "#4a3226", floorWood: "#3a2a20",
  moon: "#e8eef2", teal: "#2e6f73",
};

const FERRY_ROWS = [
  ["06:10", "MILL LANE"], ["08:45", "NORTH BANK"], ["12:30", "MILL LANE"],
  ["17:05", "NORTH BANK"], ["19:20", "MILL LANE"], ["21:47", "NORTH BANK"],
];

export function drawRoom(ctx, state, t) {
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPoster(ctx);
  drawCorkboard(ctx, state);
  drawHooksAndCap(ctx);
  drawBookcase(ctx, t);
  drawDesk(ctx, state, t);
  drawKeypadPanel(ctx, state);
  drawDoorAndLocks(ctx, state, t);
  drawLampGlow(ctx, t);
  drawDustMotes(ctx, t);
  drawVignette(ctx);
  drawTitlePlaque(ctx);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWallsAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 470);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FRAME.w, 470);
  // wainscot panels
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 452, FRAME.w, 18);
  ctx.strokeStyle = "rgba(232,196,118,0.14)";
  ctx.lineWidth = 2;
  for (let x = 40; x < FRAME.w; x += 160) ctx.strokeRect(x, 396, 120, 52);
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 470, 0, ROOM_BOTTOM);
  floor.addColorStop(0, "#463322");
  floor.addColorStop(1, PALETTE.floorWood);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, FRAME.w, ROOM_BOTTOM - 470);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 60, 470);
    ctx.lineTo(640 + i * 130, ROOM_BOTTOM);
    ctx.stroke();
  }
  // rug, worn red with a brass border
  ctx.save();
  ctx.translate(640, 566);
  ctx.scale(1, 0.24);
  ctx.fillStyle = "#6e2f28";
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(201,151,63,0.55)";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(0, 0, 272, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(242,228,196,0.25)";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 220, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWindow(ctx, t) {
  const w = GEO.window;
  ctx.fillStyle = "#081820";
  ctx.fillRect(w.x, w.y, w.w, w.h);
  ctx.save();
  ctx.beginPath(); ctx.rect(w.x, w.y, w.w, w.h); ctx.clip();
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, "#10262f");
  sky.addColorStop(1, "#1d3a42");
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // moon behind cloud
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath(); ctx.arc(w.x + 196, w.y + 62, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(16,38,47,0.72)";
  ctx.beginPath(); ctx.ellipse(w.x + 182, w.y + 52, 34, 13, -0.25, 0, Math.PI * 2); ctx.fill();
  // rooftops across the harbour street, a few windows still lit
  ctx.fillStyle = "#0a1a21";
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + 226); ctx.lineTo(w.x + 58, w.y + 196);
  ctx.lineTo(w.x + 112, w.y + 226); ctx.lineTo(w.x + 168, w.y + 188);
  ctx.lineTo(w.x + 226, w.y + 220); ctx.lineTo(w.x + w.w, w.y + 204);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,180,94,0.85)";
  [[30, 252], [84, 268], [140, 240], [196, 262], [52, 288], [168, 284]]
    .forEach(([dx, dy]) => ctx.fillRect(w.x + dx, w.y + dy, 9, 12));
  // rain streaks on the glass
  ctx.strokeStyle = "rgba(200,225,235,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const speed = 0.22 + (i % 5) * 0.05;
    const x = w.x + ((i * 67) % w.w);
    const y = w.y + ((i * 41 + t * speed) % w.h);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 14); ctx.stroke();
  }
  ctx.restore();
  // frame and muntins
  ctx.strokeStyle = "#2c1f16";
  ctx.lineWidth = 10;
  ctx.strokeRect(w.x, w.y, w.w, w.h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y); ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h / 3); ctx.lineTo(w.x + w.w, w.y + w.h / 3);
  ctx.moveTo(w.x, w.y + (2 * w.h) / 3); ctx.lineTo(w.x + w.w, w.y + (2 * w.h) / 3);
  ctx.stroke();
  ctx.fillStyle = "#2c1f16";
  ctx.fillRect(w.x - 8, w.y + w.h, w.w + 16, 12);
}

export function drawPoster(ctx) {
  const p = GEO.poster;
  ctx.fillStyle = "#241811";
  ctx.fillRect(p.x - 8, p.y - 8, p.w + 16, p.h + 16);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x + 8, p.y + 8, p.w - 16, p.h - 16);
  ctx.fillStyle = "#27333a";
  ctx.textAlign = "center";
  ctx.font = "bold 27px Georgia, serif";
  ctx.fillText("FERRY TIMES", p.x + p.w / 2, p.y + 42);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("HARBOUR — NORTH BANK", p.x + p.w / 2, p.y + 64);
  ctx.strokeStyle = "#6b5a3e";
  ctx.beginPath(); ctx.moveTo(p.x + 22, p.y + 76); ctx.lineTo(p.x + p.w - 22, p.y + 76); ctx.stroke();
  ctx.font = "bold 20px Georgia, serif";
  FERRY_ROWS.forEach(([time, place], i) => {
    const y = p.y + 100 + i * 23;
    ctx.fillStyle = "#27333a";
    ctx.textAlign = "left";
    ctx.fillText(time, p.x + 26, y);
    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.textAlign = "right";
    ctx.fillText(place, p.x + p.w - 24, y);
    ctx.font = "bold 20px Georgia, serif";
  });
  ctx.textAlign = "center";
  ctx.font = "italic 12px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("the porter writes the hour", p.x + p.w / 2 + 18, p.y + p.h - 24);
  ctx.fillText("as four figures", p.x + p.w / 2 + 18, p.y + p.h - 10);
}

function drawCorkboard(ctx, state) {
  const b = GEO.corkboard;
  ctx.fillStyle = "#241811";
  ctx.fillRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12);
  ctx.fillStyle = "#8a6844";
  ctx.fillRect(b.x, b.y, b.w, b.h);
  // small pinned scraps around the envelope
  const scraps = [[604, 92, 34, 26, -0.08], [688, 92, 36, 28, 0.06],
                  [606, 190, 40, 30, 0.05], [676, 196, 44, 30, -0.05]];
  scraps.forEach(([x, y, w, h, rot]) => {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(rot);
    ctx.fillStyle = PALETTE.paperDim;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = "rgba(39,51,58,0.5)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 5, -h / 2 + 8 + i * 7);
      ctx.lineTo(w / 2 - 5 - (i % 2) * 8, -h / 2 + 8 + i * 7);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath(); ctx.arc(0, -h / 2 + 4, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  // the sealed envelope, pinned dead centre
  const e = GEO.envelope;
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
  ctx.rotate(-0.03);
  ctx.fillStyle = state.envelopeOpen ? "#e4d3ab" : PALETTE.paper;
  ctx.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
  ctx.strokeStyle = "rgba(107,90,62,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-e.w / 2, -e.h / 2);
  ctx.lineTo(0, 4);
  ctx.lineTo(e.w / 2, -e.h / 2);
  ctx.stroke();
  if (!state.envelopeOpen) {
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath(); ctx.arc(0, 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c4553f";
    ctx.beginPath(); ctx.arc(0, 6, 5.5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#fff6dd";
    ctx.fillRect(-e.w / 2 + 8, -e.h / 2 - 12, e.w - 16, 22);
  }
  ctx.fillStyle = "#27333a";
  ctx.beginPath(); ctx.arc(0, -e.h / 2 + 3, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHooksAndCap(ctx) {
  const h = GEO.hooks;
  ctx.fillStyle = "#241811";
  ctx.fillRect(h.x, h.y, h.w, 26);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "10px Georgia, serif";
  ctx.textAlign = "center";
  ["BOAT", "CELLAR", "GATE"].forEach((label, i) => {
    const x = h.x + 20 + i * 36;
    ctx.fillText(label, x, h.y + 17);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, h.y + 26);
    ctx.quadraticCurveTo(x, h.y + 44, x + 8, h.y + 42);
    ctx.stroke();
  });
  // the porter's cap on the middle hook — every key gone, the cap remains
  ctx.save();
  ctx.translate(h.x + 56, h.y + 74);
  ctx.fillStyle = "#2e4a57";
  ctx.beginPath();
  ctx.arc(0, 4, 27, Math.PI, 0);
  ctx.lineTo(27, 10); ctx.lineTo(-27, 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#16242b";
  ctx.beginPath(); ctx.ellipse(20, 13, 24, 7, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-27, 6); ctx.lineTo(27, 6); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(0, -20, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // furled umbrella leaning below, still dripping
  ctx.fillStyle = "#2a4552";
  ctx.beginPath();
  ctx.moveTo(h.x + 70, h.y + 92);
  ctx.quadraticCurveTo(h.x + 84, h.y + 140, h.x + 88, h.y + 188);
  ctx.quadraticCurveTo(h.x + 78, h.y + 140, h.x + 62, h.y + 100);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#101d23";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(h.x + 88, h.y + 188);
  ctx.lineTo(h.x + 92, h.y + 196);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(h.x + 92, h.y + 192, 8, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
}

function drawBookcase(ctx, t) {
  const b = GEO.bookcase;
  ctx.fillStyle = "#2c1f16";
  ctx.fillRect(b.x, b.y, b.w, b.h);
  const bookColors = ["#6e2f28", "#2e6f73", "#c9973f", "#3c4a63", "#71563a", "#54383e"];
  for (let shelf = 0; shelf < 2; shelf++) {
    const shelfY = b.y + 16 + shelf * 86;
    let x = b.x + 14;
    let i = shelf * 7;
    while (x < b.x + b.w - 96) {
      const bw = 13 + ((i * 7) % 9);
      const bh = 52 + ((i * 11) % 14);
      ctx.fillStyle = bookColors[i % bookColors.length];
      ctx.fillRect(x, shelfY + 66 - bh, bw, bh);
      ctx.fillStyle = "rgba(242,228,196,0.5)";
      ctx.fillRect(x + 2, shelfY + 66 - bh + 6, bw - 4, 3);
      x += bw + 3;
      i++;
    }
    ctx.fillStyle = "#1d130c";
    ctx.fillRect(b.x + 8, shelfY + 66, b.w - 16, 8);
  }
  // kettle on a little stove at the bookcase's right end
  const k = GEO.kettle;
  ctx.fillStyle = "#1a1a1c";
  ctx.fillRect(k.x - 4, k.y + k.h, k.w + 8, 10);
  ctx.fillStyle = "#3d4348";
  ctx.beginPath();
  ctx.moveTo(k.x + 6, k.y + k.h);
  ctx.quadraticCurveTo(k.x, k.y + 8, k.x + 18, k.y + 6);
  ctx.lineTo(k.x + 44, k.y + 6);
  ctx.quadraticCurveTo(k.x + k.w, k.y + 10, k.x + k.w - 4, k.y + k.h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#2a2e32";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(k.x + 31, k.y + 8, 17, Math.PI, 0); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(k.x + k.w - 8, k.y + 22);
  ctx.lineTo(k.x + k.w + 8, k.y + 10);
  ctx.stroke();
  // steam curls
  ctx.strokeStyle = "rgba(232,238,242,0.45)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) {
    const sway = Math.sin(t * 0.002 + i * 2.1) * 4;
    ctx.beginPath();
    ctx.moveTo(k.x + k.w + 8, k.y + 8);
    ctx.quadraticCurveTo(k.x + k.w + 14 + sway, k.y - 12, k.x + k.w + 8 - sway, k.y - 30);
    ctx.stroke();
  }
}

function drawDesk(ctx, state, t) {
  const d = GEO.desk;
  // desk body and top
  ctx.fillStyle = PALETTE.deskWood;
  ctx.fillRect(d.x + 10, d.y + 22, d.w - 20, d.h - 22);
  ctx.fillStyle = "#5d4030";
  ctx.fillRect(d.x, d.y, d.w, 24);
  ctx.fillStyle = "rgba(255,180,94,0.16)";
  ctx.fillRect(d.x, d.y, d.w, 5);
  // cupboard door, left
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 3;
  ctx.strokeRect(d.x + 28, d.y + 48, 120, 116);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(d.x + 136, d.y + 106, 6, 0, Math.PI * 2); ctx.fill();
  // the drawer — shut, or slid open showing its dark inside
  const dr = GEO.drawer;
  if (state.drawerOpen) {
    ctx.fillStyle = "#170f0a";
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
    ctx.fillStyle = "#6b4a34";
    ctx.fillRect(dr.x - 6, dr.y + dr.h - 14, dr.w + 12, 30);
    ctx.fillStyle = PALETTE.paperDim;
    ctx.fillRect(dr.x + 16, dr.y + 12, 52, 34);
    ctx.fillRect(dr.x + 78, dr.y + 18, 44, 28);
    ctx.strokeStyle = "rgba(39,51,58,0.45)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(dr.x + 22, dr.y + 21 + i * 8);
      ctx.lineTo(dr.x + 62 - (i % 2) * 10, dr.y + 21 + i * 8);
      ctx.stroke();
    }
    if (!state.tookBrassKey) drawKeyShape(ctx, dr.x + 44, dr.y + 30, 1.1, PALETTE.brassLight);
    if (!state.tookCard) {
      ctx.fillStyle = "#fff6dd";
      ctx.fillRect(dr.x + 88, dr.y + 10, 38, 30);
    }
  } else {
    ctx.fillStyle = "#553a2a";
    ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(dr.x + 8, dr.y + 8, dr.w - 16, dr.h - 16);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + 30, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#170f0a";
    ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + 52, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(dr.x + dr.w / 2 - 2.5, dr.y + 52, 5, 10);
  }
  // ledger and mug on the desktop
  ctx.fillStyle = "#31435c";
  ctx.fillRect(600, d.y - 8, 64, 10);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(604, d.y - 11, 56, 5);
  ctx.fillStyle = "#7a3b2e";
  roundRect(ctx, 726, d.y - 22, 26, 24, 4); ctx.fill();
  ctx.strokeStyle = "#7a3b2e";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(756, d.y - 10, 8, -1.2, 1.2); ctx.stroke();
  drawLamp(ctx, t);
  drawDeskClock(ctx, state);
  if (!state.tookOpener) drawLetterOpener(ctx);
  // chair back, pushed in and silhouetted against the desk front
  ctx.fillStyle = "#1d130c";
  roundRect(ctx, 448, 492, 88, 108, 10); ctx.fill();
  ctx.strokeStyle = "rgba(201,151,63,0.35)";
  ctx.lineWidth = 2;
  roundRect(ctx, 462, 506, 60, 72, 8); ctx.stroke();
}

function drawLamp(ctx, t) {
  const l = GEO.lamp;
  const cx = l.x + l.w / 2;
  ctx.strokeStyle = "#1d130c";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, l.y + l.h); ctx.lineTo(cx, l.y + 52); ctx.stroke();
  ctx.fillStyle = "#1d130c";
  ctx.beginPath(); ctx.ellipse(cx, l.y + l.h, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  const flicker = 0.92 + 0.08 * Math.sin(t * 0.011) * Math.sin(t * 0.0043);
  const shade = ctx.createLinearGradient(0, l.y, 0, l.y + 58);
  shade.addColorStop(0, "#2e6f73");
  shade.addColorStop(1, "#1e4a4e");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(cx - 20, l.y);
  ctx.lineTo(cx + 20, l.y);
  ctx.lineTo(cx + 42, l.y + 58);
  ctx.lineTo(cx - 42, l.y + 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,196,110,${0.95 * flicker})`;
  ctx.beginPath(); ctx.ellipse(cx, l.y + 58, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
}

function drawDeskClock(ctx, state) {
  const c = GEO.clock;
  const cx = c.x + c.w / 2, cy = c.y + 30;
  ctx.fillStyle = "#241811";
  roundRect(ctx, c.x, c.y, c.w, c.h, 8); ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#27333a";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * 19, cy - Math.cos(a) * 19, i % 3 === 0 ? 2.4 : 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // stopped at 23:05, the hour the storm took the telephone
  const hourA = ((23 % 12) + 5 / 60) / 12 * Math.PI * 2;
  const minA = (5 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#27333a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 12, cy - Math.cos(hourA) * 12); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 18, cy - Math.cos(minA) * 18); ctx.stroke();
  if (state.readNote && !state.tookIronKey) {
    // a glint of tape and iron under the clock's base
    ctx.fillStyle = "rgba(232,196,118,0.9)";
    ctx.fillRect(c.x + 8, c.y + c.h - 4, 20, 5);
  }
}

export function drawKeyShape(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-14, 0, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.fillRect(-7, -2.5, 30, 5);
  ctx.fillRect(15, 2, 5, 9);
  ctx.fillRect(6, 2, 5, 7);
  ctx.restore();
}

function drawLetterOpener(ctx) {
  const o = GEO.opener;
  ctx.save();
  ctx.translate(o.x + 8, o.y + 14);
  ctx.rotate(-0.06);
  const blade = ctx.createLinearGradient(0, -6, 0, 6);
  blade.addColorStop(0, "#d7dee2");
  blade.addColorStop(1, "#8d9aa1");
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(26, -5); ctx.lineTo(78, 0); ctx.lineTo(26, 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, -6, -6, 34, 12, 6); ctx.fill();
  ctx.fillStyle = "#8a6425";
  ctx.beginPath(); ctx.arc(2, 0, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawKeypadPanel(ctx, state) {
  const k = GEO.keypad;
  ctx.fillStyle = "#1c2226";
  roundRect(ctx, k.x, k.y, k.w, k.h, 8); ctx.fill();
  ctx.strokeStyle = "rgba(201,151,63,0.5)";
  ctx.lineWidth = 2;
  roundRect(ctx, k.x, k.y, k.w, k.h, 8); ctx.stroke();
  // display
  ctx.fillStyle = state.keypadOpen ? "#1e4632" : "#12262b";
  roundRect(ctx, k.x + 8, k.y + 10, k.w - 16, 24, 4); ctx.fill();
  ctx.fillStyle = state.keypadOpen ? "#8fe3b0" : "#9fd8e0";
  ctx.font = "bold 15px monospace";
  ctx.textAlign = "center";
  const shown = state.keypadOpen ? "OPEN" : (state.keypadEntry + "····").slice(0, 4);
  ctx.fillText(shown, k.x + k.w / 2, k.y + 27);
  // twelve keys
  const miniLabels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  miniLabels.forEach((label, i) => {
    const x = k.x + 10 + (i % 3) * 16, y = k.y + 44 + Math.floor(i / 3) * 19;
    ctx.fillStyle = "#2e383e";
    roundRect(ctx, x, y, 13, 15, 3); ctx.fill();
    ctx.fillStyle = "rgba(232,238,242,0.75)";
    ctx.font = "9px monospace";
    ctx.fillText(label, x + 6.5, y + 11);
  });
  // status light
  ctx.fillStyle = state.keypadOpen ? "#57d98a" : "#e05240";
  ctx.beginPath(); ctx.arc(k.x + k.w / 2, k.y + k.h - 9, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawDoorAndLocks(ctx, state, t) {
  const d = GEO.door;
  // frame
  ctx.fillStyle = "#241811";
  ctx.fillRect(d.x - 10, d.y - 10, d.w + 20, d.h + 10);
  if (state.escaped) {
    const dawn = ctx.createLinearGradient(0, d.y, 0, d.y + d.h);
    dawn.addColorStop(0, "#f7d9a0");
    dawn.addColorStop(0.55, "#f2b879");
    dawn.addColorStop(1, "#c97e52");
    ctx.fillStyle = dawn;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    ctx.fillStyle = "rgba(90,46,38,0.75)";
    ctx.beginPath();
    ctx.moveTo(d.x, d.y + 330);
    ctx.lineTo(d.x + 60, d.y + 290); ctx.lineTo(d.x + 120, d.y + 322);
    ctx.lineTo(d.x + 170, d.y + 296); ctx.lineTo(d.x + d.w, d.y + 326);
    ctx.lineTo(d.x + d.w, d.y + d.h); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath(); ctx.arc(d.x + 140, d.y + 120, 30, 0, Math.PI * 2); ctx.fill();
    // the door slab swung inward, seen edge-on at the left
    ctx.fillStyle = PALETTE.doorWood;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + 34, d.y + 26);
    ctx.lineTo(d.x + 34, d.y + d.h - 20); ctx.lineTo(d.x, d.y + d.h);
    ctx.closePath(); ctx.fill();
    return;
  }
  // door slab
  const slab = ctx.createLinearGradient(d.x, 0, d.x + d.w, 0);
  slab.addColorStop(0, "#65382d");
  slab.addColorStop(0.5, PALETTE.doorWood);
  slab.addColorStop(1, "#4a2620");
  ctx.fillStyle = slab;
  ctx.fillRect(d.x, d.y, d.w, d.h);
  // transom glass with moonlight
  ctx.fillStyle = "#16303a";
  ctx.fillRect(d.x + 24, d.y + 18, d.w - 48, 58);
  ctx.fillStyle = "rgba(232,238,242,0.8)";
  ctx.beginPath(); ctx.arc(d.x + d.w - 58, d.y + 40, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3a2019";
  ctx.lineWidth = 5;
  ctx.strokeRect(d.x + 24, d.y + 18, d.w - 48, 58);
  ctx.beginPath();
  ctx.moveTo(d.x + d.w / 2, d.y + 18); ctx.lineTo(d.x + d.w / 2, d.y + 76);
  ctx.stroke();
  // recessed panels
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 3;
  ctx.strokeRect(d.x + 24, d.y + 300, d.w - 48, 96);
  ctx.strokeRect(d.x + 24, d.y + 420, d.w - 48, 92);
  // light leaking at the edges once every lock is off
  if (state.chainOff && state.keypadOpen && state.dialOpen) {
    const pulse = 0.55 + 0.3 * Math.sin(t * 0.004);
    ctx.strokeStyle = `rgba(255,214,140,${pulse})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(d.x + 2, d.y + 2, d.w - 4, d.h - 4);
  }
  drawDialPlate(ctx, state);
  drawChainAndPadlock(ctx, state);
  // handle
  const hd = GEO.doorHandle;
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(hd.x + 14, hd.y + 14, 9, 0, Math.PI * 2); ctx.fill();
  roundRect(ctx, hd.x + 8, hd.y + 14, 12, 40, 6); ctx.fill();
}

function drawDialPlate(ctx, state) {
  const p = GEO.dialPlate;
  ctx.fillStyle = "#2a1c12";
  roundRect(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12); ctx.stroke();
  state.dials.forEach((symbol, i) => {
    const cx = p.x + 30 + i * 48, cy = p.y + p.h / 2;
    const disc = ctx.createRadialGradient(cx - 6, cy - 8, 4, cx, cy, 22);
    disc.addColorStop(0, "#e8c476");
    disc.addColorStop(1, "#9a7028");
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5d431a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * Math.PI * 2;
      ctx.fillStyle = "#5d431a";
      ctx.beginPath();
      ctx.arc(cx + Math.sin(a) * 17, cy - Math.cos(a) * 17, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    drawSymbol(ctx, symbol, cx, cy, 11, "#3a2a10");
  });
  ctx.fillStyle = state.dialOpen ? "#57d98a" : "#e05240";
  ctx.beginPath(); ctx.arc(p.x + p.w - 12, p.y + 12, 4.5, 0, Math.PI * 2); ctx.fill();
}

function drawChainAndPadlock(ctx, state) {
  const d = GEO.door;
  ctx.strokeStyle = "#9aa4ab";
  ctx.lineWidth = 5;
  ctx.setLineDash([9, 6]);
  ctx.lineCap = "round";
  if (!state.chainOff) {
    ctx.beginPath();
    ctx.moveTo(d.x - 4, 330);
    ctx.quadraticCurveTo(d.x + d.w / 2, 412, d.x + d.w + 4, 348);
    ctx.stroke();
    ctx.setLineDash([]);
    const p = GEO.padlock;
    ctx.strokeStyle = "#c8d2d8";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 18, 16, Math.PI, 0); ctx.stroke();
    const body = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    body.addColorStop(0, "#d9a94e");
    body.addColorStop(1, "#9a7028");
    ctx.fillStyle = body;
    roundRect(ctx, p.x, p.y + 16, p.w, p.h - 16, 8); ctx.fill();
    ctx.fillStyle = "#3a2a10";
    ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + 42, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p.x + p.w / 2 - 3, p.y + 42, 6, 13);
  } else {
    // chain dropped, hanging from its wall hook beside the door
    ctx.beginPath();
    ctx.moveTo(d.x - 4, 330);
    ctx.quadraticCurveTo(d.x - 22, 430, d.x + 6, 500);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#c8d2d8";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(d.x + 6, 512, 13, Math.PI * 0.9, Math.PI * 2.2); ctx.stroke();
    ctx.fillStyle = "#b98c38";
    roundRect(ctx, d.x - 16, 520, 44, 40, 7); ctx.fill();
  }
  ctx.setLineDash([]);
}

export function drawSymbol(ctx, name, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (name === "bell") {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.75, -r * 0.7, r * 0.7, r * 0.35);
    ctx.lineTo(r * 0.95, r * 0.7);
    ctx.lineTo(-r * 0.95, r * 0.7);
    ctx.lineTo(-r * 0.7, r * 0.35);
    ctx.quadraticCurveTo(-r * 0.75, -r * 0.7, 0, -r);
    ctx.fill();
    ctx.beginPath(); ctx.arc(0, r * 0.92, r * 0.24, 0, Math.PI * 2); ctx.fill();
  } else if (name === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI * 0.3, Math.PI * 1.7);
    ctx.quadraticCurveTo(r * 1.05, 0, Math.cos(Math.PI * 0.3) * r, Math.sin(Math.PI * 0.3) * r);
    ctx.fill();
  } else if (name === "boat") {
    ctx.beginPath();
    ctx.moveTo(-r, r * 0.35); ctx.lineTo(r, r * 0.35);
    ctx.lineTo(r * 0.62, r * 0.9); ctx.lineTo(-r * 0.62, r * 0.9);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.3); ctx.lineTo(0, -r);
    ctx.lineTo(r * 0.72, r * 0.3);
    ctx.closePath(); ctx.fill();
  } else if (name === "wave") {
    for (const dy of [-0.42, 0.28]) {
      ctx.beginPath();
      ctx.moveTo(-r, r * dy);
      ctx.quadraticCurveTo(-r * 0.5, r * (dy - 0.55), 0, r * dy);
      ctx.quadraticCurveTo(r * 0.5, r * (dy + 0.55), r, r * dy);
      ctx.stroke();
    }
  } else if (name === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  } else if (name === "key") {
    ctx.beginPath(); ctx.arc(-r * 0.45, 0, r * 0.48, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(r, 0);
    ctx.moveTo(r * 0.62, 0); ctx.lineTo(r * 0.62, r * 0.5);
    ctx.moveTo(r, 0); ctx.lineTo(r, r * 0.62);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLampGlow(ctx, t) {
  const flicker = 0.9 + 0.1 * Math.sin(t * 0.011) * Math.sin(t * 0.0043);
  const glow = ctx.createRadialGradient(400, 358, 20, 400, 358, 430);
  glow.addColorStop(0, `rgba(255,180,94,${0.34 * flicker})`);
  glow.addColorStop(0.5, `rgba(255,160,80,${0.13 * flicker})`);
  glow.addColorStop(1, "rgba(255,160,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FRAME.w, ROOM_BOTTOM);
  // cold spill from the window, balancing the lamp
  const cold = ctx.createRadialGradient(186, 220, 30, 186, 220, 380);
  cold.addColorStop(0, "rgba(140,190,210,0.13)");
  cold.addColorStop(1, "rgba(140,190,210,0)");
  ctx.fillStyle = cold;
  ctx.fillRect(0, 0, FRAME.w, ROOM_BOTTOM);
}

function drawDustMotes(ctx, t) {
  ctx.fillStyle = "rgba(255,220,170,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = 300 + ((i * 97 + t * 0.008 * (1 + (i % 3))) % 520);
    const y = 140 + ((i * 61 + Math.sin(t * 0.0006 + i) * 22) % 340);
    ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 320, 340, 640, 340, 860);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(2,8,11,0.55)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, FRAME.w, ROOM_BOTTOM);
}

function drawTitlePlaque(ctx) {
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(8,20,26,0.55)";
  roundRect(ctx, 20, 14, 252, 34, 6); ctx.fill();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("THE NIGHT PORTER", 34, 37);
  // hanging sign over the door
  const d = GEO.door;
  ctx.fillStyle = "#241811";
  roundRect(ctx, d.x + 34, 16, 140, 30, 5); ctx.fill();
  ctx.strokeStyle = "rgba(201,151,63,0.6)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, d.x + 34, 16, 140, 30, 5); ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("PORTER'S LODGE", d.x + d.w / 2, 37);
}
