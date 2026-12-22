// narration.js — the porter's inner voice, one line at a time along the
// bottom of the room. Every click answers here first: what he sees, what
// he tries, why it did or did not work. Typewriter reveal, never blocking.

import { FRAME, ROOM_BOTTOM, POCKETS_TOP } from "./geometry.js";
import { PALETTE } from "./room-art.js";

export function say(state, text, now) {
  state.thought = text;
  state.thoughtAt = now;
}

export function drawNarration(ctx, state, t) {
  ctx.fillStyle = "rgba(6,16,21,0.82)";
  ctx.fillRect(0, ROOM_BOTTOM, FRAME.w, POCKETS_TOP - ROOM_BOTTOM);
  ctx.strokeStyle = "rgba(201,151,63,0.3)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, ROOM_BOTTOM);
  ctx.lineTo(FRAME.w, ROOM_BOTTOM);
  ctx.stroke();

  // typewriter: ~55 characters a second, whole line readable in a glance
  const elapsed = Math.max(0, t - state.thoughtAt);
  const shown = state.thought.slice(0, Math.floor(elapsed / 18));
  ctx.textAlign = "left";
  ctx.fillStyle = PALETTE.paper;
  ctx.font = "italic 20px Georgia, serif";
  ctx.fillText("“" + shown + (shown.length < state.thought.length ? "" : "”"), 28, ROOM_BOTTOM + 31);
}
