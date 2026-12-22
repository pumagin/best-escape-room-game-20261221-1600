// hints.js — help that waits until the room has stalled.
// The hint button stays dim while you are making progress; it only wakes
// after 35 seconds without a step forward (or three failed lock attempts),
// and each hint pushes the next one 30 seconds away. Hints escalate from
// a nudge toward the right corner of the room to nearly saying it plainly.

import { FRAME, ROOM_BOTTOM } from "./geometry.js";
import { PALETTE } from "./room-art.js";
import { roundRectPath } from "./inventory.js";

export const STALL_MS = 35000;
export const HINT_RECT = { x: FRAME.w - 196, y: ROOM_BOTTOM + 8, w: 168, h: 32 };
export const MUTE_RECT = { x: FRAME.w - 56, y: 14, w: 40, h: 34 };

const LADDER = [
  { when: (s) => !s.tookOpener, hints: [
    "Something on the desk catches the lamplight.",
    "The brass letter opener, right of the clock. Take it.",
    "Click the letter opener on the desk to pocket it."] },
  { when: (s) => !s.envelopeOpen, hints: [
    "Someone left me a sealed envelope, pinned where I would see it.",
    "Hold the letter opener, then click the envelope on the corkboard.",
    "Select the opener in my pockets (or press 1), then click the envelope."] },
  { when: (s) => !s.tookIronKey, hints: [
    "The note says a small key sleeps somewhere on this desk.",
    "Taped beneath the stopped clock. Click the clock.",
    "Click the desk clock to take the small iron key from under it."] },
  { when: (s) => !s.drawerOpen, hints: [
    "The desk drawer has a keyhole, and I have a small iron key.",
    "Hold the iron key and click the drawer.",
    "Select the iron key, then click the desk drawer to unlock it."] },
  { when: (s) => !s.tookBrassKey || !s.tookCard, hints: [
    "The open drawer is not empty. Take everything in it.",
    "Click the drawer again to take the brass key and the torn card.",
    "Click inside the open drawer — brass key first, then the card."] },
  { when: (s) => !s.chainOff, hints: [
    "One lock is plain iron and brass: the padlock on the chain.",
    "The brass key from the drawer fits the padlock. Hold it, click the padlock.",
    "Select the brass key, then click the padlock on the door chain."] },
  { when: (s) => !s.keypadOpen, hints: [
    "The keypad wants four figures. The room has been showing me times all night.",
    "The note: the code is when the last ferry leaves, written as four figures. The timetable is on the wall.",
    "Read the ferry timetable: the last sailing is 21:47. Enter 2147 on the keypad."] },
  { when: (s) => !s.dialOpen, hints: [
    "The ring lock turns on three pictures. The torn card names them, in order.",
    "First what rings over the water, then what climbs the sky, then what carries you home.",
    "Set the dials to bell, moon, boat — then pull the ring."] },
  { when: (s) => !s.escaped, hints: [
    "All three locks are off. The door is only a door now.",
    "Click the door.",
    "Click the door and walk out into the morning."] },
];

export function currentObjective(state) {
  const step = LADDER.find((entry) => entry.when(state));
  return step ? step.hints : ["I am out. The harbour bell can ring for someone else."];
}

export function hintReadyAt(state) {
  return state.lastProgressAt + STALL_MS;
}

export function hintAvailable(state, now) {
  return !state.escaped && now >= hintReadyAt(state);
}

// Returns the hint text, or null while the room has not stalled yet.
export function takeHint(state, now) {
  if (!hintAvailable(state, now)) return null;
  const hints = currentObjective(state);
  const level = Math.min(state.hintLevel || 0, hints.length - 1);
  state.hintLevel = level + 1;
  state.hintsUsed++;
  state.lastProgressAt = now - (STALL_MS - 30000); // next hint in 30s
  return hints[level];
}

export function noteProgress(state, now) {
  state.lastProgressAt = now;
  state.hintLevel = 0;
  state.failedAttempts = 0;
}

export function noteFailure(state, now) {
  state.failedAttempts++;
  if (state.failedAttempts >= 3) {
    // three wrong tries at a lock is its own kind of stall
    state.lastProgressAt = Math.min(state.lastProgressAt, now - STALL_MS);
  }
}

export function drawHintButton(ctx, state, now) {
  const r = HINT_RECT;
  const ready = hintAvailable(state, now);
  const pulse = ready ? 0.65 + 0.35 * Math.sin(now * 0.005) : 0;
  ctx.fillStyle = ready ? `rgba(58,84,66,${0.75 + pulse * 0.25})` : "rgba(18,38,46,0.85)";
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = ready ? PALETTE.amber : "rgba(201,151,63,0.35)";
  ctx.lineWidth = ready ? 2.5 : 1.5;
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.font = "bold 15px Georgia, serif";
  if (state.escaped) {
    ctx.fillStyle = "rgba(242,228,196,0.5)";
    ctx.fillText("Out at last", r.x + r.w / 2, r.y + 21);
  } else if (ready) {
    ctx.fillStyle = PALETTE.paper;
    ctx.fillText("Hint — press H", r.x + r.w / 2, r.y + 21);
  } else {
    const seconds = Math.ceil((hintReadyAt(state) - now) / 1000);
    ctx.fillStyle = "rgba(242,228,196,0.55)";
    ctx.fillText(`Hint wakes in ${seconds}s`, r.x + r.w / 2, r.y + 21);
  }
}

export function drawMuteButton(ctx, state) {
  const r = MUTE_RECT;
  ctx.fillStyle = "rgba(8,20,26,0.55)";
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  ctx.strokeStyle = "rgba(201,151,63,0.4)";
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(state.muted ? "✕♪" : "♪", r.x + r.w / 2, r.y + 23);
}
