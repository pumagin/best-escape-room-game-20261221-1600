// puzzles.js — the chain of the room, and how each lock answers.
// The order a player can work out: opener → sealed envelope → note →
// iron key under the clock → desk drawer → brass key + torn card →
// padlock; the timetable on the wall gives the keypad its four figures;
// the card's riddle turns the three dials. No lock rewards guessing:
// the keypad buzzes, the ring lock only clunks, neither leaks a digit.

import { GEO, rectCenter } from "./geometry.js";
import { DIAL_SYMBOLS, DIAL_ANSWER, KEYPAD_CODE, hasItem, giveItem, removeItem, allLocksOpen } from "./state.js";
import { say } from "./narration.js";
import { noteProgress, noteFailure } from "./hints.js";
import { sfx } from "./audio.js";

// fx: { now, flyItem(id, fromPoint), shake(strength) } supplied by main.js
export function interact(state, id, fx) {
  const held = state.selected;
  switch (id) {
    case "opener": {
      state.tookOpener = true;
      giveItem(state, "opener");
      fx.flyItem("opener", rectCenter(GEO.opener));
      sfx.pickUp();
      say(state, "My letter opener. Brass, and sharper than it looks.", fx.now);
      noteProgress(state, fx.now);
      break;
    }
    case "envelope": {
      if (!state.envelopeOpen) {
        if (held === "opener" || hasItem(state, "opener")) {
          state.envelopeOpen = true;
          state.readNote = true;
          giveItem(state, "note");
          fx.flyItem("note", rectCenter(GEO.envelope));
          sfx.slice();
          setTimeout(() => sfx.paper(), 180);
          state.overlay = "note";
          say(state, "Inside, a note in my own hand — I do not remember writing it.", fx.now);
          noteProgress(state, fx.now);
        } else {
          sfx.paper();
          say(state, "Sealed with red wax, addressed to me. Tearing it feels wrong; something sharp would do.", fx.now);
        }
      } else if (hasItem(state, "note")) {
        state.overlay = "note";
        sfx.paper();
      }
      break;
    }
    case "poster": {
      state.overlay = "poster";
      sfx.tick();
      say(state, "The ferry timetable. I have read it a thousand nights; tonight it reads differently.", fx.now);
      break;
    }
    case "clock": {
      if (state.readNote && !state.tookIronKey) {
        state.tookIronKey = true;
        giveItem(state, "ironKey");
        fx.flyItem("ironKey", rectCenter(GEO.clock));
        sfx.clink();
        say(state, "Taped beneath the clock, exactly where the note said: a small iron key.", fx.now);
        noteProgress(state, fx.now);
      } else {
        sfx.tick();
        say(state, "Stopped at five past eleven, when the storm took the telephone. It has not ticked since.", fx.now);
      }
      break;
    }
    case "drawer": {
      if (!state.drawerOpen) {
        if (held === "ironKey" || hasItem(state, "ironKey")) {
          state.drawerOpen = true;
          removeItem(state, "ironKey");
          sfx.keyTurn();
          setTimeout(() => sfx.drawer(), 160);
          say(state, "The little key turns. Inside: a brass key, and a torn card.", fx.now);
          noteProgress(state, fx.now);
        } else {
          sfx.heavyClunk();
          fx.shake(3);
          say(state, "Locked. The keyhole is small — a small key, then, kept somewhere in this room.", fx.now);
        }
      } else if (!state.tookBrassKey) {
        state.tookBrassKey = true;
        giveItem(state, "brassKey");
        fx.flyItem("brassKey", rectCenter(GEO.drawer));
        sfx.clink();
        say(state, "A heavy brass key. It smells faintly of river water.", fx.now);
        noteProgress(state, fx.now);
      } else if (!state.tookCard) {
        state.tookCard = true;
        giveItem(state, "card");
        fx.flyItem("card", rectCenter(GEO.drawer));
        sfx.paper();
        state.overlay = "card";
        say(state, "And the torn card. Three lines, in my hand again.", fx.now);
        noteProgress(state, fx.now);
      } else {
        sfx.drawer();
        say(state, "Empty now, but for old timetables and dust.", fx.now);
      }
      break;
    }
    case "padlock": {
      if (held === "brassKey" || hasItem(state, "brassKey")) {
        state.chainOff = true;
        removeItem(state, "brassKey");
        sfx.padlock();
        setTimeout(() => sfx.chainDrop(), 220);
        fx.shake(2);
        say(state, "The brass key fits. The chain drops — one lock down, two to go.", fx.now);
        noteProgress(state, fx.now);
      } else {
        sfx.clink();
        fx.shake(2);
        say(state, "A harbour padlock, heavy as a fist. It wants its own brass key, not force.", fx.now);
      }
      break;
    }
    case "keypad": {
      if (state.keypadOpen) {
        sfx.tick();
        say(state, "The deadbolt is open. The little light has gone green and quiet.", fx.now);
      } else {
        state.overlay = "keypad";
        sfx.tick();
        say(state, "Four figures, the porter writes the hour…", fx.now);
      }
      break;
    }
    case "dials": {
      if (state.dialOpen) {
        sfx.tick();
        say(state, "The ring hangs open, its three pictures at rest.", fx.now);
      } else {
        state.overlay = "dial";
        sfx.ratchet();
        say(state, "Three dials, six pictures each. The ring only turns for the right three, in order.", fx.now);
      }
      break;
    }
    case "door": {
      if (state.escaped) break;
      if (allLocksOpen(state)) {
        state.escaped = true;
        state.overlay = "end";
        sfx.creak();
        setTimeout(() => sfx.dawn(), 500);
        say(state, "Morning, and the harbour bell. I was never locked in — I was being kept until I understood the room.", fx.now);
        noteProgress(state, fx.now);
      } else {
        const shut = [!state.chainOff && "the chain", !state.keypadOpen && "the keypad", !state.dialOpen && "the ring"]
          .filter(Boolean).join(", ");
        sfx.heavyClunk();
        fx.shake(4);
        say(state, `The door holds fast: still shut — ${shut}.`, fx.now);
      }
      break;
    }
    case "lamp":
      sfx.tick();
      say(state, "The lamp is the only warm thing in the room. I will not be turning it off.", fx.now);
      break;
    case "kettle":
      sfx.kettle();
      say(state, "Still warm. Whoever locked me in made tea first. Or I did, and forgot.", fx.now);
      break;
    case "hooks":
      sfx.clink();
      say(state, "Boathouse, cellar, gate — every key gone from its hook. Only my cap kept its place.", fx.now);
      break;
    case "window":
      say(state, "Rain, rooftops, one lit window across the street. The glass is cold enough to ache.", fx.now);
      break;
    case "bookcase":
      sfx.paper();
      say(state, "Tide tables, ledgers, a novel with the last page torn out. Not tonight.", fx.now);
      break;
    default:
      break;
  }
}

// --- the keypad ----------------------------------------------------------

export function keypadPress(state, key, fx) {
  if (state.keypadOpen) return;
  if (key === "clear") {
    state.keypadEntry = "";
    sfx.tick();
    return;
  }
  if (key === "enter") {
    if (state.keypadEntry.length < 4) {
      sfx.buzz();
      say(state, "Four figures, no fewer. The porter is particular.", fx.now);
      return;
    }
    if (state.keypadEntry === KEYPAD_CODE) {
      state.keypadOpen = true;
      state.keypadEntry = "";
      sfx.deadbolt();
      fx.shake(2);
      say(state, "21:47 — the last ferry home. The deadbolt slides back like it was waiting.", fx.now);
      noteProgress(state, fx.now);
      setTimeout(() => { if (state.overlay === "keypad") state.overlay = null; }, 900);
    } else {
      state.keypadEntry = "";
      sfx.buzz();
      fx.shake(5);
      noteFailure(state, fx.now);
      say(state, "A flat buzz. Not that hour. The room knows the right one; I have seen it written.", fx.now);
    }
    return;
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.keypadBeep(key);
    if (state.keypadEntry.length === 4) {
      setTimeout(() => keypadPress(state, "enter", { ...fx, now: performance.now() }), 260);
    }
  }
}

// --- the ring lock --------------------------------------------------------

export function dialTurn(state, index, direction, fx) {
  if (state.dialOpen) return;
  const at = DIAL_SYMBOLS.indexOf(state.dials[index]);
  const next = (at + direction + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
  state.dials[index] = DIAL_SYMBOLS[next];
  sfx.ratchet();
}

export function pullRing(state, fx) {
  if (state.dialOpen) return;
  if (state.dials.every((symbol, i) => symbol === DIAL_ANSWER[i])) {
    state.dialOpen = true;
    sfx.ringOpens();
    fx.shake(2);
    say(state, "Bell, moon, boat — what rings, what climbs, what carries me home. The ring opens.", fx.now);
    noteProgress(state, fx.now);
    setTimeout(() => { if (state.overlay === "dial") state.overlay = null; }, 1100);
  } else {
    sfx.heavyClunk();
    fx.shake(5);
    noteFailure(state, fx.now);
    say(state, "The ring turns a finger's width and stops dead. The order is wrong, or the pictures are.", fx.now);
  }
}
