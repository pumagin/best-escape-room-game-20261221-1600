// shots.js — staged moments for screenshots, reached with ?shot=NAME.
// Each preset puts the real game state into a moment a player passes
// through, then main.js freezes the clock so the render is repeatable:
//   start  the lodge as the night begins, pockets empty
//   room   mid-escape: chain off, pockets full, two locks still shut
//   play   at the keypad, two figures of the ferry hour entered
//   dial   at the ring lock, two of the riddle's pictures turned true
//   end    out, into the morning

export const SHOT_TIME = 42000; // frozen frame time for staged renders

function midEscape(state, now, chainOff = true) {
  state.tookOpener = true;
  state.envelopeOpen = true;
  state.readNote = true;
  state.tookIronKey = true;
  state.drawerOpen = true;
  state.tookBrassKey = true;
  state.tookCard = true;
  state.chainOff = chainOff;
  state.inventory = chainOff
    ? ["opener", "note", "card"]
    : ["opener", "note", "brassKey", "card"];
  state.selected = null;
  state.thoughtAt = now - 60000;
}

export function applyShot(state, name, now) {
  if (name === "start") {
    state.thought = "Three locks on my own door. The storm took the telephone, so it is me and this room.";
    state.thoughtAt = now - 60000;
  } else if (name === "room") {
    // the cover moment: pockets full, all three locks still shut,
    // the timetable answering from the wall
    midEscape(state, now, false);
    state.thought = "A brass key, a torn card, a timetable. Three locks — and the room is answering.";
  } else if (name === "play") {
    midEscape(state, now);
    state.overlay = "keypad";
    state.keypadEntry = "21";
    state.thought = "Four figures, the porter writes the hour…";
  } else if (name === "dial") {
    midEscape(state, now);
    state.keypadOpen = true;
    state.dials = ["bell", "moon", "wave"];
    state.overlay = "dial";
    state.thought = "First what rings over the water, then what climbs the sky…";
  } else if (name === "end") {
    midEscape(state, now);
    state.keypadOpen = true;
    state.dialOpen = true;
    state.dials = ["bell", "moon", "boat"];
    state.escaped = true;
    state.overlay = "end";
    state.clicks = 34;
    state.hintsUsed = 1;
    state.startedAt = now - 277000;
    state.escapedAt = now;
    state.thought = "Morning, and the harbour bell.";
  }
  return state;
}
