// overlays.js — close looks at the room's important things: the timetable
// read properly, the note, the torn card, the keypad under your fingers,
// the ring lock's three dials, and the morning at the end. Each overlay
// publishes its buttons so main.js can route clicks without knowing art.

import { FRAME } from "./geometry.js";
import { PALETTE, drawSymbol } from "./room-art.js";
import { roundRectPath } from "./inventory.js";

const PANEL = {
  poster: { x: 410, y: 56,  w: 460, h: 548 },
  note:   { x: 390, y: 130, w: 500, h: 400 },
  card:   { x: 410, y: 150, w: 460, h: 360 },
  keypad: { x: 470, y: 96,  w: 340, h: 468 },
  dial:   { x: 340, y: 130, w: 600, h: 400 },
  end:    { x: 390, y: 140, w: 500, h: 380 },
};

export function overlayPanel(name) {
  return PANEL[name] || null;
}

export function overlayButtons(state) {
  const name = state.overlay;
  if (!name) return [];
  const p = PANEL[name];
  const buttons = [];
  if (name !== "end") {
    buttons.push({ id: "close", rect: { x: p.x + p.w - 46, y: p.y + 12, w: 34, h: 34 } });
  }
  if (name === "keypad") {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "enter"];
    keys.forEach((key, i) => {
      buttons.push({
        id: "key:" + key,
        rect: { x: p.x + 52 + (i % 3) * 84, y: p.y + 168 + Math.floor(i / 3) * 72, w: 68, h: 56 },
      });
    });
  }
  if (name === "dial") {
    for (let i = 0; i < 3; i++) {
      const cx = p.x + 120 + i * 180;
      buttons.push({ id: "dialUp:" + i,   rect: { x: cx - 34, y: p.y + 66,  w: 68, h: 40 } });
      buttons.push({ id: "dialDown:" + i, rect: { x: cx - 34, y: p.y + 252, w: 68, h: 40 } });
    }
    buttons.push({ id: "pull", rect: { x: p.x + p.w / 2 - 110, y: p.y + 316, w: 220, h: 52 } });
  }
  if (name === "end") {
    buttons.push({ id: "restart", rect: { x: p.x + p.w / 2 - 110, y: p.y + 286, w: 220, h: 52 } });
  }
  return buttons;
}

export function drawOverlay(ctx, state, t) {
  const name = state.overlay;
  if (!name) return;
  ctx.fillStyle = "rgba(4,12,16,0.62)";
  ctx.fillRect(0, 0, FRAME.w, FRAME.h);
  const p = PANEL[name];
  if (name === "poster") drawPosterClose(ctx, p);
  else if (name === "note") drawNoteClose(ctx, p);
  else if (name === "card") drawCardClose(ctx, p);
  else if (name === "keypad") drawKeypadClose(ctx, state, p, t);
  else if (name === "dial") drawDialClose(ctx, state, p, t);
  else if (name === "end") drawEndPanel(ctx, state, p, t);
  if (name !== "end") drawCloseButton(ctx, p);
}

function panelBase(ctx, p, fill) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = fill;
  roundRectPath(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.fill();
  ctx.restore();
}

function drawCloseButton(ctx, p) {
  const x = p.x + p.w - 29, y = p.y + 29;
  ctx.fillStyle = "rgba(13,33,41,0.85)";
  ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.paper;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 6); ctx.lineTo(x + 6, y + 6);
  ctx.moveTo(x + 6, y - 6); ctx.lineTo(x - 6, y + 6);
  ctx.stroke();
}

function drawPosterClose(ctx, p) {
  panelBase(ctx, p, "#241811");
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(p.x + 14, p.y + 14, p.w - 28, p.h - 28);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(p.x + 30, p.y + 30, p.w - 60, p.h - 60);
  ctx.textAlign = "center";
  ctx.fillStyle = "#27333a";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("FERRY TIMES", p.x + p.w / 2, p.y + 92);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("HARBOUR — NORTH BANK · DAILY", p.x + p.w / 2, p.y + 124);
  ctx.beginPath();
  ctx.moveTo(p.x + 60, p.y + 144); ctx.lineTo(p.x + p.w - 60, p.y + 144);
  ctx.strokeStyle = "#6b5a3e"; ctx.stroke();
  const rows = [["06:10", "MILL LANE"], ["08:45", "NORTH BANK"], ["12:30", "MILL LANE"],
                ["17:05", "NORTH BANK"], ["19:20", "MILL LANE"], ["21:47", "NORTH BANK"]];
  rows.forEach(([time, place], i) => {
    const y = p.y + 196 + i * 48;
    ctx.textAlign = "left";
    ctx.font = "bold 34px Georgia, serif";
    ctx.fillStyle = "#27333a";
    ctx.fillText(time, p.x + 76, y);
    ctx.textAlign = "right";
    ctx.font = "20px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.fillText(place, p.x + p.w - 76, y);
  });
  ctx.textAlign = "center";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("the porter writes the hour as four figures", p.x + p.w / 2, p.y + p.h - 44);
}

function paperLines(ctx, p, title, lines) {
  panelBase(ctx, p, PALETTE.paper);
  ctx.strokeStyle = "rgba(107,90,62,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(p.x + 18, p.y + 18, p.w - 36, p.h - 36);
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b5a3e";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(title, p.x + p.w / 2, p.y + 58);
  ctx.fillStyle = "#27333a";
  ctx.font = "italic 24px Georgia, serif";
  lines.forEach((line, i) => {
    ctx.fillText(line, p.x + p.w / 2, p.y + 122 + i * 40);
  });
}

function drawNoteClose(ctx, p) {
  paperLines(ctx, p, "A NOTE, IN MY OWN HAND", [
    "For the porter, when the storm",
    "locks the door —",
    "the keypad keeps the hour of the",
    "last ferry home, written the way",
    "I write it: four figures.",
    "The desk drawer's key is taped",
    "beneath the clock.",
  ]);
  ctx.textAlign = "right";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("— myself", p.x + p.w - 64, p.y + p.h - 42);
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath(); ctx.arc(p.x + 58, p.y + p.h - 52, 15, 0, Math.PI * 2); ctx.fill();
}

function drawCardClose(ctx, p) {
  paperLines(ctx, p, "THE TORN CARD", [
    "First what rings over the water,",
    "then what climbs the sky,",
    "then what carries you home.",
    "",
    "Turn them in that order,",
    "and pull.",
  ]);
}

function drawKeypadClose(ctx, state, p, t) {
  panelBase(ctx, p, "#1c2226");
  ctx.strokeStyle = "rgba(201,151,63,0.55)";
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("DEADBOLT KEYPAD", p.x + p.w / 2, p.y + 44);
  // display
  ctx.fillStyle = state.keypadOpen ? "#1e4632" : "#0e2229";
  roundRectPath(ctx, p.x + 52, p.y + 62, p.w - 104, 72, 10);
  ctx.fill();
  ctx.fillStyle = state.keypadOpen ? "#8fe3b0" : "#9fd8e0";
  ctx.font = "bold 46px monospace";
  const entry = state.keypadEntry;
  const shown = state.keypadOpen
    ? "OPEN"
    : entry + "·".repeat(4 - entry.length) + (Math.floor(t / 500) % 2 ? "" : "");
  ctx.fillText(shown, p.x + p.w / 2, p.y + 112);
  ctx.font = "italic 15px Georgia, serif";
  ctx.fillStyle = "rgba(242,228,196,0.6)";
  ctx.fillText("four figures — type, or click", p.x + p.w / 2, p.y + 156);
  // keys
  const labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  labels.forEach((label, i) => {
    const x = p.x + 52 + (i % 3) * 84, y = p.y + 168 + Math.floor(i / 3) * 72;
    const grad = ctx.createLinearGradient(0, y, 0, y + 56);
    grad.addColorStop(0, "#39454c");
    grad.addColorStop(1, "#242e34");
    ctx.fillStyle = grad;
    roundRectPath(ctx, x, y, 68, 56, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.35)";
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, x, y, 68, 56, 9);
    ctx.stroke();
    ctx.fillStyle = label === "C" ? "#e08a7a" : PALETTE.paper;
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText(label, x + 34, y + 38);
  });
  ctx.fillStyle = state.keypadOpen ? "#57d98a" : "#e05240";
  ctx.beginPath(); ctx.arc(p.x + p.w / 2, p.y + p.h - 20, 6, 0, Math.PI * 2); ctx.fill();
}

function drawDialClose(ctx, state, p, t) {
  panelBase(ctx, p, "#2a1c12");
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("THE RING LOCK", p.x + p.w / 2, p.y + 44);
  state.dials.forEach((symbol, i) => {
    const cx = p.x + 120 + i * 180, cy = p.y + 180;
    // turn arrows
    ctx.fillStyle = "rgba(242,228,196,0.85)";
    ctx.font = "26px Georgia, serif";
    ctx.fillText("▲", cx, p.y + 96);
    ctx.fillText("▼", cx, p.y + 284);
    const disc = ctx.createRadialGradient(cx - 18, cy - 24, 10, cx, cy, 72);
    disc.addColorStop(0, "#e8c476");
    disc.addColorStop(1, "#9a7028");
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#5d431a";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 68, 0, Math.PI * 2); ctx.stroke();
    for (let n = 0; n < 6; n++) {
      const a = (n / 6) * Math.PI * 2;
      ctx.fillStyle = "#5d431a";
      ctx.beginPath();
      ctx.arc(cx + Math.sin(a) * 56, cy - Math.cos(a) * 56, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // marker at the top: the picture that counts
    ctx.fillStyle = PALETTE.red;
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy - 84); ctx.lineTo(cx + 9, cy - 84); ctx.lineTo(cx, cy - 70);
    ctx.closePath(); ctx.fill();
    drawSymbol(ctx, symbol, cx, cy, 34, "#3a2a10");
    ctx.fillStyle = PALETTE.paper;
    ctx.font = "italic 18px Georgia, serif";
    ctx.fillText(symbol, cx, p.y + 312);
  });
  // pull button
  const bx = p.x + p.w / 2 - 110, by = p.y + 316;
  const glow = state.dialOpen ? 0.9 : 0.65 + 0.2 * Math.sin(t * 0.004);
  ctx.fillStyle = state.dialOpen ? "#2a5a3e" : `rgba(110,47,40,${glow})`;
  roundRectPath(ctx, bx, by, 220, 52, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRectPath(ctx, bx, by, 220, 52, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(state.dialOpen ? "THE RING IS OPEN" : "PULL THE RING", p.x + p.w / 2, by + 34);
}

function drawEndPanel(ctx, state, p, t) {
  panelBase(ctx, p, "rgba(13,33,41,0.94)");
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, p.x, p.y, p.w, p.h, 14);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("OUT, INTO THE MORNING", p.x + p.w / 2, p.y + 76);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText("Three locks, and every answer was", p.x + p.w / 2, p.y + 122);
  ctx.fillText("already hanging in plain sight.", p.x + p.w / 2, p.y + 150);
  const seconds = Math.max(1, Math.round(((state.escapedAt || t) - state.startedAt) / 1000));
  const mm = Math.floor(seconds / 60), ss = String(seconds % 60).padStart(2, "0");
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "rgba(242,228,196,0.85)";
  ctx.fillText(`Time in the lodge   ${mm}:${ss}`, p.x + p.w / 2, p.y + 202);
  ctx.fillText(`Clicks   ${state.clicks}        Hints   ${state.hintsUsed}`, p.x + p.w / 2, p.y + 234);
  const bx = p.x + p.w / 2 - 110, by = p.y + 286;
  ctx.fillStyle = "#2a5a3e";
  roundRectPath(ctx, bx, by, 220, 52, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRectPath(ctx, bx, by, 220, 52, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("LOCK ME IN AGAIN", p.x + p.w / 2, by + 34);
}
