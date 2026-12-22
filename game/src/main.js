// main.js — boot, the frame loop, and every input the lodge answers:
// mouse hover and click, double-click to read, Tab + Enter to walk the
// room by keyboard, number keys for pockets, H for a hint once stalled,
// M to mute, Esc to step back. ?shot=NAME stages a frozen moment.

import { createState } from "./state.js";
import { FRAME, inRect } from "./geometry.js";
import { drawRoom, PALETTE } from "./room-art.js";
import { drawPockets, slotAt, slotRect, roundRectPath } from "./inventory.js";
import { drawNarration, say } from "./narration.js";
import { drawHintButton, drawMuteButton, takeHint, HINT_RECT, MUTE_RECT } from "./hints.js";
import { hotspotAt, liveHotspots } from "./hotspots.js";
import { interact, keypadPress, dialTurn, pullRing } from "./puzzles.js";
import { drawOverlay, overlayButtons, overlayPanel } from "./overlays.js";
import { ensureAudio, setMuted, sfx } from "./audio.js";
import { applyShot, SHOT_TIME } from "./shots.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const shotName = new URLSearchParams(location.search).get("shot");

let state = createState(performance.now());
if (shotName) {
  applyShot(state, shotName, SHOT_TIME);
  state.lastProgressAt = SHOT_TIME - 40000; // hint awake, as it is mid-stall
}

let flyIns = [];
let ripples = [];
let shakeUntil = 0;
let shakeStrength = 0;
let mouse = { x: -100, y: -100 };

const fx = {
  now: 0,
  flyItem(id, from) {
    const index = state.inventory.indexOf(id);
    const slot = slotRect(Math.max(0, index));
    flyIns.push({ id, from, to: { x: slot.x + slot.w / 2, y: slot.y + slot.h / 2 }, at: performance.now() });
  },
  shake(strength) {
    shakeStrength = strength;
    shakeUntil = performance.now() + 260;
  },
};

function fitToWindow() {
  const scale = Math.min(window.innerWidth / FRAME.w, window.innerHeight / FRAME.h);
  canvas.style.width = Math.floor(FRAME.w * scale) + "px";
  canvas.style.height = Math.floor(FRAME.h * scale) + "px";
}
window.addEventListener("resize", fitToWindow);
fitToWindow();
canvas.focus();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (FRAME.w / rect.width),
    y: (event.clientY - rect.top) * (FRAME.h / rect.height),
  };
}

canvas.addEventListener("mousemove", (event) => {
  mouse = toGameCoords(event);
  const spot = state.overlay ? null : hotspotAt(state, mouse.x, mouse.y);
  state.hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot || slotAt(mouse.x, mouse.y) >= 0 ? "pointer" : "default";
});

canvas.addEventListener("click", (event) => {
  ensureAudio();
  const { x, y } = toGameCoords(event);
  const now = performance.now();
  fx.now = now;
  state.clicks++;
  ripples.push({ x, y, at: now });

  if (inRect(x, y, MUTE_RECT)) {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.overlay) {
    handleOverlayClick(x, y, now);
    return;
  }
  if (inRect(x, y, HINT_RECT)) {
    askForHint(now);
    return;
  }
  const slot = slotAt(x, y);
  if (slot >= 0) {
    selectSlot(slot, now);
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    interact(state, spot.id, fx);
    if (state.escaped && !state.escapedAt) state.escapedAt = now;
  } else if (state.selected) {
    state.selected = null;
    sfx.tick();
  }
});

canvas.addEventListener("dblclick", (event) => {
  const { x, y } = toGameCoords(event);
  const slot = slotAt(x, y);
  const id = slot >= 0 ? state.inventory[slot] : null;
  if (id === "note" || id === "card") {
    state.overlay = id;
    sfx.paper();
  }
});

function handleOverlayClick(x, y, now) {
  fx.now = now;
  const button = overlayButtons(state).find((b) => inRect(x, y, b.rect));
  if (!button) {
    const panel = overlayPanel(state.overlay);
    if (panel && !inRect(x, y, panel) && state.overlay !== "end") state.overlay = null;
    return;
  }
  const [kind, arg] = button.id.split(":");
  if (kind === "close") state.overlay = null;
  else if (kind === "key") keypadPress(state, arg, fx);
  else if (kind === "dialUp") dialTurn(state, Number(arg), 1, fx);
  else if (kind === "dialDown") dialTurn(state, Number(arg), -1, fx);
  else if (kind === "pull") pullRing(state, fx);
  else if (kind === "restart") restart(now);
}

function selectSlot(slot, now) {
  const id = state.inventory[slot];
  if (!id) return;
  if (state.selected === id) {
    // second click on a paper reads it; on a tool, puts it away
    if (id === "note" || id === "card") {
      state.overlay = id;
      sfx.paper();
    } else {
      state.selected = null;
      sfx.tick();
    }
    return;
  }
  state.selected = id;
  sfx.tick();
  say(state, "In hand: " + idName(id) + ". Now, where does it belong?", now);
}

function idName(id) {
  return { opener: "the letter opener", note: "the note", ironKey: "the small iron key",
           brassKey: "the brass key", card: "the torn card" }[id] || id;
}

function askForHint(now) {
  const hint = takeHint(state, now);
  if (hint) {
    sfx.paper();
    say(state, hint, now);
  } else {
    sfx.tick();
    say(state, "Not yet. The room believes I can see it — give it a little longer.", now);
  }
}

function restart(now) {
  const muted = state.muted;
  state = createState(now);
  state.muted = muted;
  flyIns = [];
  sfx.creak();
}

window.addEventListener("keydown", (event) => {
  ensureAudio();
  const now = performance.now();
  fx.now = now;
  const key = event.key;
  if (key === "Escape") {
    if (state.overlay && state.overlay !== "end") state.overlay = null;
    else state.selected = null;
    return;
  }
  if (key === "m" || key === "M") {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.overlay === "keypad") {
    if (/^[0-9]$/.test(key)) keypadPress(state, key, fx);
    else if (key === "Enter") keypadPress(state, "enter", fx);
    else if (key === "Backspace") keypadPress(state, "clear", fx);
    return;
  }
  if (state.overlay === "dial") {
    if (key === "1" || key === "2" || key === "3") dialTurn(state, Number(key) - 1, event.shiftKey ? -1 : 1, fx);
    else if (key === "Enter") pullRing(state, fx);
    return;
  }
  if (state.overlay) return;
  if (key === "h" || key === "H") { askForHint(now); return; }
  if (/^[1-5]$/.test(key)) { selectSlot(Number(key) - 1, now); return; }
  if (key === "Tab") {
    event.preventDefault();
    const spots = liveHotspots(state);
    state.focusIndex = (state.focusIndex + (event.shiftKey ? -1 : 1) + spots.length) % spots.length;
    const spot = spots[state.focusIndex];
    state.hoverId = spot.id;
    say(state, spot.label(state) + ".", now);
    return;
  }
  if (key === "Enter" && state.focusIndex >= 0) {
    const spot = liveHotspots(state)[state.focusIndex];
    if (spot) {
      state.clicks++;
      interact(state, spot.id, fx);
      if (state.escaped && !state.escapedAt) state.escapedAt = now;
    }
  }
});

function drawHoverAndFocus(t) {
  const spots = liveHotspots(state);
  const hovered = spots.find((s) => s.id === state.hoverId);
  if (hovered && !state.overlay) {
    const r = hovered.rect;
    const glow = 0.45 + 0.25 * Math.sin(t * 0.006);
    ctx.strokeStyle = `rgba(255,196,110,${glow})`;
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
    ctx.stroke();
    // name tag near the cursor, or above the object when keyboard-focused
    const label = hovered.label(state);
    ctx.font = "bold 16px Georgia, serif";
    const w = ctx.measureText(label).width + 22;
    const lx = Math.min(Math.max(mouse.x + 16, 8), FRAME.w - w - 8);
    const ly = Math.max(mouse.y - 40, 8);
    ctx.fillStyle = "rgba(8,20,26,0.88)";
    roundRectPath(ctx, lx, ly, w, 30, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(201,151,63,0.6)";
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, lx, ly, w, 30, 7);
    ctx.stroke();
    ctx.fillStyle = PALETTE.paper;
    ctx.textAlign = "left";
    ctx.fillText(label, lx + 11, ly + 20);
  }
}

function drawRipples(t) {
  ripples = ripples.filter((r) => t - r.at < 420);
  for (const ripple of ripples) {
    const k = (t - ripple.at) / 420;
    ctx.strokeStyle = `rgba(255,214,140,${0.7 * (1 - k)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, 6 + k * 30, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function frame() {
  const t = shotName ? SHOT_TIME : performance.now();
  ctx.save();
  if (!shotName && t < shakeUntil) {
    const k = (shakeUntil - t) / 260;
    ctx.translate((Math.random() - 0.5) * shakeStrength * 2 * k,
                  (Math.random() - 0.5) * shakeStrength * 2 * k);
  }
  drawRoom(ctx, state, t);
  drawHoverAndFocus(t);
  drawNarration(ctx, state, t);
  drawHintButton(ctx, state, t);
  drawPockets(ctx, state, t, shotName ? [] : flyIns);
  drawMuteButton(ctx, state);
  if (!shotName) drawRipples(t);
  drawOverlay(ctx, state, t);
  ctx.restore();
  flyIns = flyIns.filter((fly) => t - fly.at < 520);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
