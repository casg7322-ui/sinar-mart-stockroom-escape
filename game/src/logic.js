// Pure puzzle logic for Locked In at Sinar Mart. No DOM, no canvas:
// the same module drives the browser game and the Node solve-path test.
//
// The chain (three locks, one room):
//   1. KEYPAD locker  — code 7-2-9-4, hidden in plain sight on the promo
//      poster (Kopi 7, Teh 2, Roti 9, Susu 4). Yields screwdriver + note.
//   2. DIAL chiller   — three dials set to 18 / 6 / 24, from the note in
//      the locker ("chiller hums at eighteen, six, twenty-four").
//      Yields the shutter crank handle.
//   3. SHUTTER        — needs the crank AND the shutter key. The key is
//      taped inside the wall vent, which only the screwdriver opens.

export const KEYPAD_CODE = "7294";
export const DIAL_CODE = [18, 6, 24];
export const HINT_COST_SECONDS = 30;

export const ITEMS = {
  screwdriver: { name: "Screwdriver", icon: "🪛" },
  note: { name: "Chiller note", icon: "🧾" },
  crank: { name: "Crank handle", icon: "🕹️" },
  key: { name: "Shutter key", icon: "🗝️" },
};

export const HINTS = [
  "The promo poster is not just prices. Read the four big numbers in order: Kopi, Teh, Roti, Susu.",
  "The locker keypad wants those four poster numbers. Something useful is taped inside.",
  "A screwdriver opens more than screws. Look up — the wall vent above the counter.",
  "The note from the locker names three numbers for the chiller dials, left to right.",
  "The shutter needs two things in your hands: its key, and the crank from the chiller.",
];

export function createState() {
  return {
    phase: "title", // title | play | escaped
    inventory: [],
    seenPoster: false,
    lockerOpen: false,
    ventOpen: false,
    chillerOpen: false,
    shutterOpen: false,
    keypadEntry: "",
    dials: [0, 0, 0],
    wrongCodes: 0,
    hintsUsed: 0,
    startedAt: null,
    escapedAt: null,
    message: "The shutter rattled down at 2 a.m. and the till phone is dead. Dawn shift arrives at six — get out before then.",
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function examinePoster(state) {
  state.seenPoster = true;
  state.message = "Promo poster: Kopi 7 · Teh 2 · Roti 9 · Susu 4. Four prices, four digits — in plain sight all along.";
  return state;
}

export function pressKeypad(state, digit) {
  if (state.lockerOpen) return { ok: false, reason: "already-open" };
  if (digit === "C") {
    state.keypadEntry = "";
    return { ok: true, reason: "cleared" };
  }
  if (state.keypadEntry.length >= 4) return { ok: false, reason: "full" };
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return { ok: true, reason: "typing" };
  if (state.keypadEntry === KEYPAD_CODE) {
    state.lockerOpen = true;
    state.keypadEntry = "";
    give(state, "screwdriver");
    give(state, "note");
    state.message = "Locker clicks open: a screwdriver, and a note in your own handwriting — “chiller dials: eighteen, six, twenty-four.”";
    return { ok: true, reason: "unlocked" };
  }
  state.wrongCodes += 1;
  state.keypadEntry = "";
  state.message =
    state.wrongCodes === 1
      ? "Buzz. Wrong code. The poster prices are still on the wall…"
      : state.wrongCodes === 2
        ? "Buzz-buzz. Kopi, Teh, Roti, Susu — in that order."
        : "The keypad sulks. Four digits, straight off the promo poster.";
  return { ok: false, reason: "wrong" };
}

export function turnDial(state, index, delta) {
  if (state.chillerOpen) return { ok: false, reason: "already-open" };
  const next = (state.dials[index] + delta + 30) % 30;
  state.dials[index] = next;
  return { ok: true, reason: "turned", value: next };
}

export function tryChiller(state) {
  if (state.chillerOpen) return { ok: false, reason: "already-open" };
  const match = state.dials.every((v, i) => v === DIAL_CODE[i]);
  if (!match) {
    state.wrongCodes += 1;
    state.message = has(state, "note")
      ? "The chiller door stays sealed. The note said eighteen, six, twenty-four."
      : "Three dials, no idea. Something in this room must know the numbers.";
    return { ok: false, reason: "wrong" };
  }
  state.chillerOpen = true;
  give(state, "crank");
  state.message = "Cold air rolls out. Behind the soda crates: the shutter crank handle, exactly where you left it.";
  return { ok: true, reason: "unlocked" };
}

export function openVent(state) {
  if (state.ventOpen) return { ok: false, reason: "already-open" };
  if (!has(state, "screwdriver")) {
    state.message = "Four screws hold the vent grille. Fingernails will not do it.";
    return { ok: false, reason: "need-screwdriver" };
  }
  state.ventOpen = true;
  give(state, "key");
  state.message = "Grille off. Taped inside the duct, wrapped in a receipt: the shutter key.";
  return { ok: true, reason: "unlocked" };
}

export function tryShutter(state, now = Date.now()) {
  if (state.shutterOpen) return { ok: false, reason: "already-open" };
  if (!has(state, "key") || !has(state, "crank")) {
    const missing = [!has(state, "key") && "the shutter key", !has(state, "crank") && "the crank handle"]
      .filter(Boolean)
      .join(" and ");
    state.message = `The shutter will not budge. You still need ${missing}.`;
    return { ok: false, reason: "missing", missing };
  }
  state.shutterOpen = true;
  state.phase = "escaped";
  state.escapedAt = now;
  state.message = "Key turns, crank winds, dawn pours in. You are out before the morning shift.";
  return { ok: true, reason: "escaped" };
}

export function locksOpen(state) {
  return [state.lockerOpen, state.chillerOpen, state.shutterOpen].filter(Boolean).length;
}

export function nextHint(state) {
  if (!state.seenPoster) return HINTS[0];
  if (!state.lockerOpen) return HINTS[1];
  if (!state.ventOpen) return HINTS[2];
  if (!state.chillerOpen) return HINTS[3];
  return HINTS[4];
}

export function useHint(state) {
  state.hintsUsed += 1;
  state.message = `Hint (+${HINT_COST_SECONDS}s): ${nextHint(state)}`;
  return state.message;
}

export function elapsedSeconds(state, now = Date.now()) {
  if (!state.startedAt) return 0;
  const end = state.escapedAt ?? now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000)) + state.hintsUsed * HINT_COST_SECONDS;
}

// The intended solve path, in order — used by the Node verification test
// and readable as a walkthrough in the source outline.
export const SOLUTION = [
  "Read the promo poster: Kopi 7, Teh 2, Roti 9, Susu 4.",
  "Enter 7294 on the staff-locker keypad; take the screwdriver and chiller note.",
  "Unscrew the wall vent with the screwdriver; take the shutter key.",
  "Set the chiller dials to 18, 6, 24 (from the note); pull the door, take the crank.",
  "At the shutter, use key + crank to wind it open and escape before dawn.",
];

export function rankFor(seconds, hintsUsed, wrongCodes) {
  const score = seconds + hintsUsed * 45 + wrongCodes * 15;
  if (score <= 240) return { rank: "S", title: "Dawn Shift Legend" };
  if (score <= 420) return { rank: "A", title: "Out Before the Roosters" };
  if (score <= 660) return { rank: "B", title: "Coffee Still Warm" };
  if (score <= 960) return { rank: "C", title: "Morning Shift Saw Nothing" };
  return { rank: "D", title: "Slept in the Stockroom" };
}
