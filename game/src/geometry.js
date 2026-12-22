// geometry.js — where everything in the lodge stands, in canvas pixels.
// The room is one fixed frame, 1280x720: the lodge above, the porter's
// pockets along the bottom. Art, hotspots and overlays all read from here
// so a drawn object and its click target can never drift apart.

export const FRAME = { w: 1280, h: 720 };
export const ROOM_BOTTOM = 600;      // floor meets the narration strip
export const POCKETS_TOP = 648;      // inventory strip starts here

export const GEO = {
  window:    { x: 56,  y: 56,  w: 260, h: 316 },
  poster:    { x: 356, y: 58,  w: 200, h: 248 },
  corkboard: { x: 592, y: 76,  w: 144, h: 160 },
  envelope:  { x: 626, y: 122, w: 80,  h: 54 },
  hooks:     { x: 764, y: 88,  w: 108, h: 196 },
  bookcase:  { x: 56,  y: 414, w: 260, h: 186 },
  kettle:    { x: 238, y: 372, w: 62,  h: 44 },
  desk:      { x: 352, y: 412, w: 416, h: 188 },
  lamp:      { x: 358, y: 300, w: 84,  h: 114 },
  clock:     { x: 516, y: 350, w: 68,  h: 64 },
  opener:    { x: 636, y: 404, w: 92,  h: 26 },
  drawer:    { x: 596, y: 456, w: 148, h: 78 },
  keypad:    { x: 896, y: 280, w: 60,  h: 132 },
  door:      { x: 976, y: 64,  w: 208, h: 536 },
  dialPlate: { x: 1002, y: 182, w: 156, h: 76 },
  padlock:   { x: 1036, y: 356, w: 56,  h: 72 },
  doorHandle:{ x: 990, y: 348, w: 34,  h: 60 },
};

export function inRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function rectCenter(r) {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
