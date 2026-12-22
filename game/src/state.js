// state.js — the whole game state in one object, plus the item catalogue.
// Every other module reads or mutates this shape; nothing hides state elsewhere.

export const ITEMS = {
  opener:  { name: "Letter opener", blurb: "Brass, sharp enough for sealed paper." },
  note:    { name: "Porter's note", blurb: "In a careful hand. Double-click to read." },
  ironKey: { name: "Small iron key", blurb: "Cold, and taped under a clock until now." },
  brassKey:{ name: "Brass key", blurb: "Heavy. It smells faintly of river water." },
  card:    { name: "Torn card", blurb: "Three lines, in the porter's hand. Double-click to read." },
};

export const DIAL_SYMBOLS = ["bell", "moon", "boat", "wave", "star", "key"];
export const DIAL_ANSWER = ["bell", "moon", "boat"]; // what rings, what climbs, what carries you home
export const KEYPAD_CODE = "2147";                    // the last ferry, 21:47, as four figures

export function createState(now = performance.now()) {
  return {
    // story flags, in the order the room expects you to earn them
    tookOpener: false,
    envelopeOpen: false,
    readNote: false,
    tookIronKey: false,
    drawerOpen: false,
    tookBrassKey: false,
    tookCard: false,
    // the three locks on the door
    chainOff: false,     // padlock, opened with the brass key
    keypadOpen: false,   // deadbolt, opened with the ferry time
    dialOpen: false,     // ring lock, opened with the riddle's three symbols
    escaped: false,
    // pockets
    inventory: [],       // item ids, in the order found
    selected: null,      // item id currently in hand
    // interaction
    overlay: null,       // null | "poster" | "note" | "card" | "keypad" | "dial" | "end"
    keypadEntry: "",
    dials: ["wave", "star", "key"],
    hoverId: null,
    focusIndex: -1,      // keyboard hotspot focus (Tab)
    // narration + stats
    thought: "Three locks on my own door. The storm took the telephone, so it is me and this room.",
    thoughtAt: now,
    startedAt: now,
    lastProgressAt: now,
    clicks: 0,
    hintsUsed: 0,
    failedAttempts: 0,
    muted: false,
  };
}

export function allLocksOpen(state) {
  return state.chainOff && state.keypadOpen && state.dialOpen;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}
