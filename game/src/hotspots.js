// hotspots.js — everything in the lodge that answers a click, with the
// name it shows on hover. Small, important things are tested first so the
// padlock wins over the door behind it. Tab cycles this same list.

import { GEO, inRect } from "./geometry.js";

export const HOTSPOTS = [
  { id: "opener",   rect: GEO.opener,    when: (s) => !s.tookOpener,
    label: () => "Brass letter opener" },
  { id: "envelope", rect: GEO.envelope,  when: () => true,
    label: (s) => (s.envelopeOpen ? "Opened envelope" : "Sealed envelope") },
  { id: "poster",   rect: GEO.poster,    when: () => true,
    label: () => "Ferry timetable" },
  { id: "clock",    rect: GEO.clock,     when: () => true,
    label: (s) => (s.readNote && !s.tookIronKey ? "Stopped clock — something under it" : "Stopped clock") },
  { id: "drawer",   rect: GEO.drawer,    when: () => true,
    label: (s) => (s.drawerOpen ? "Open desk drawer" : "Locked desk drawer") },
  { id: "padlock",  rect: GEO.padlock,   when: (s) => !s.chainOff,
    label: () => "Padlock on the chain" },
  { id: "keypad",   rect: GEO.keypad,    when: () => true,
    label: (s) => (s.keypadOpen ? "Keypad — deadbolt open" : "Keypad deadbolt") },
  { id: "dials",    rect: GEO.dialPlate, when: () => true,
    label: (s) => (s.dialOpen ? "Ring lock — open" : "Ring lock, three dials") },
  { id: "lamp",     rect: GEO.lamp,      when: () => true,
    label: () => "Desk lamp" },
  { id: "kettle",   rect: GEO.kettle,    when: () => true,
    label: () => "Kettle" },
  { id: "hooks",    rect: GEO.hooks,     when: () => true,
    label: () => "Key hooks, all empty" },
  { id: "window",   rect: GEO.window,    when: () => true,
    label: () => "Window, rain on the glass" },
  { id: "bookcase", rect: GEO.bookcase,  when: () => true,
    label: () => "Tide tables and ledgers" },
  { id: "door",     rect: GEO.door,      when: () => true,
    label: (s) => (s.escaped ? "Morning" : "The door — three locks") },
];

export function hotspotAt(state, px, py) {
  for (const spot of HOTSPOTS) {
    if (spot.when(state) && inRect(px, py, spot.rect)) return spot;
  }
  return null;
}

export function liveHotspots(state) {
  return HOTSPOTS.filter((spot) => spot.when(state));
}
