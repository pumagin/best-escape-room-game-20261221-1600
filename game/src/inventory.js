// inventory.js — the porter's pockets: the strip along the bottom that
// shows everything found so far, which item is in hand, and what it is.
// Click an item to hold it, click a thing in the room to use it there,
// double-click a paper to read it. Number keys 1-5 do the same.

import { ITEMS } from "./state.js";
import { FRAME, POCKETS_TOP } from "./geometry.js";
import { PALETTE, drawKeyShape } from "./room-art.js";

export const SLOT = { x: 148, y: POCKETS_TOP + 8, w: 64, h: 56, gap: 12, count: 5 };

export function slotRect(index) {
  return { x: SLOT.x + index * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

export function slotAt(px, py) {
  for (let i = 0; i < SLOT.count; i++) {
    const r = slotRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function drawPockets(ctx, state, t, flyIns) {
  ctx.fillStyle = "#0a1a21";
  ctx.fillRect(0, POCKETS_TOP, FRAME.w, FRAME.h - POCKETS_TOP);
  ctx.strokeStyle = "rgba(201,151,63,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, POCKETS_TOP);
  ctx.lineTo(FRAME.w, POCKETS_TOP);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText("POCKETS", 28, POCKETS_TOP + 32);
  ctx.fillStyle = "rgba(242,228,196,0.55)";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("what I have found", 28, POCKETS_TOP + 52);

  for (let i = 0; i < SLOT.count; i++) {
    const r = slotRect(i);
    const id = state.inventory[i];
    const held = id && id === state.selected;
    ctx.fillStyle = held ? "#2a4038" : "#12262e";
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = held ? PALETTE.amber : "rgba(201,151,63,0.35)";
    ctx.lineWidth = held ? 3 : 1.5;
    roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    ctx.fillStyle = "rgba(242,228,196,0.4)";
    ctx.font = "11px Georgia, serif";
    ctx.fillText(String(i + 1), r.x + 6, r.y + 15);
    if (id) {
      const bob = held ? Math.sin(t * 0.006) * 2 : 0;
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2 + 4 + bob, 1);
    }
  }

  // items still flying from the room into their slot
  for (const fly of flyIns) {
    const k = Math.min(1, (t - fly.at) / 480);
    const ease = 1 - Math.pow(1 - k, 3);
    const x = fly.from.x + (fly.to.x - fly.from.x) * ease;
    const y = fly.from.y + (fly.to.y - fly.from.y) * ease - Math.sin(ease * Math.PI) * 60;
    drawItemIcon(ctx, fly.id, x, y, 1.15 - ease * 0.15);
  }

  // name and blurb of the item in hand, or a quiet prompt
  const textX = SLOT.x + SLOT.count * (SLOT.w + SLOT.gap) + 18;
  ctx.textAlign = "left";
  if (state.selected) {
    ctx.fillStyle = PALETTE.paper;
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText(ITEMS[state.selected].name, textX, POCKETS_TOP + 32);
    ctx.fillStyle = "rgba(242,228,196,0.7)";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText(ITEMS[state.selected].blurb, textX, POCKETS_TOP + 54);
  } else {
    ctx.fillStyle = "rgba(242,228,196,0.6)";
    ctx.font = "italic 15px Georgia, serif";
    ctx.fillText(
      state.inventory.length
        ? "Click an item to hold it, then click where it belongs."
        : "Empty. The room is holding everything I need, somewhere.",
      textX, POCKETS_TOP + 42);
  }
}

export function drawItemIcon(ctx, id, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === "opener") {
    ctx.rotate(-0.5);
    ctx.fillStyle = "#cfd8dd";
    ctx.beginPath();
    ctx.moveTo(-2, -4); ctx.lineTo(24, 0); ctx.lineTo(-2, 4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    roundRectPath(ctx, -24, -5, 24, 10, 5); ctx.fill();
  } else if (id === "note" || id === "card") {
    ctx.rotate(id === "note" ? -0.06 : 0.08);
    ctx.fillStyle = id === "note" ? PALETTE.paper : "#fff6dd";
    ctx.beginPath();
    ctx.moveTo(-15, -19); ctx.lineTo(15, -19); ctx.lineTo(15, 12);
    if (id === "card") { ctx.lineTo(6, 19); ctx.lineTo(-4, 13); ctx.lineTo(-15, 19); }
    else ctx.lineTo(-15, 19);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(39,51,58,0.65)";
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-10, -11 + i * 7);
      ctx.lineTo(10 - (i % 2) * 6, -11 + i * 7);
      ctx.stroke();
    }
    if (id === "note") {
      ctx.fillStyle = PALETTE.red;
      ctx.beginPath(); ctx.arc(9, 13, 4.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (id === "ironKey") {
    ctx.rotate(-0.35);
    drawKeyShape(ctx, 0, 0, 1.05, "#aeb9bf");
  } else if (id === "brassKey") {
    ctx.rotate(-0.35);
    drawKeyShape(ctx, 0, 0, 1.15, PALETTE.brassLight);
  }
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
