// Game state: where Nara stands, what she carries, what the bay remembers.

export function createState() {
  return {
    scene: 'harbor',
    started: false,
    ended: false,
    time: 0,
    player: { x: 430, y: 548, tx: 430, ty: 548, face: 1, walking: false, pending: null },
    inventory: ['chart', 'key'],
    selected: null,               // inventory item id armed for use
    hover: null,                  // hotspot under the cursor
    hoverItem: null,
    mouse: { x: 0, y: 0 },
    dialogue: null,               // { speaker, text, choices? }
    toast: null,                  // { text, until }
    flags: {
      metSari: false, readNotice: false, tookFish: false, tradedFish: false,
      bellFixed: false, bellRung: false, drawerOpen: false, tookFlask: false,
      tookCloth: false, lampOiled: false, lensClean: false, lampLit: false,
      catPetted: 0, chartRead: false,
    },
    shotLabels: false,
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function say(state, speaker, text, choices = null) {
  state.dialogue = { speaker, text, choices };
}

export function toast(state, text) {
  state.toast = { text, until: state.time + 3.2 };
}

// The one-line objective shown in the corner; it follows the puzzle chain
// so the player always knows the next honest step.
export function objective(state) {
  const f = state.flags;
  if (f.lampLit) return 'The ferry is coming home.';
  if (!f.metSari) return 'Talk to Sari by the ferry post.';
  if (!f.bellRung) {
    if (!has(state, 'clapper') && !f.bellFixed) return 'Find the tidebell\u2019s missing clapper.';
    if (!f.bellFixed) return 'Fit the clapper back into the tidebell.';
    return 'Ring the tidebell for the ferry.';
  }
  if (!f.lampOiled) {
    if (!has(state, 'flask') && !has(state, 'oil')) return 'Fetch the oil flask from the workshop.';
    if (!has(state, 'oil')) return 'Fill the flask at the oil barrel.';
    return 'Pour the oil into the lamp.';
  }
  if (!f.lensClean) return 'Polish the great lens with the cloth.';
  return 'Light the lamp. The ferry is waiting.';
}
