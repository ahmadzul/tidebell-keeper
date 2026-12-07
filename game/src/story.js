// The story of Karang Bay: hotspots, dialogue, and the puzzle chain.
// Bell first (a gull has the clapper), then the lamp (oil, cloth, matches).
// Sari the ferryman remembers every step and says so.

import { has, give, take, say, toast } from './state.js';
import { sfx } from './audio.js';

export const HOTSPOTS = {
  harbor: [
    { id: 'sari',   label: 'Sari the ferryman', verb: 'Talk to', x: 250, y: 330, w: 110, h: 190, walk: [395, 545] },
    { id: 'notice', label: 'harbour notice',    verb: 'Read',    x: 118, y: 300, w: 96,  h: 130, walk: [215, 535] },
    { id: 'crate',  label: 'fish crate',        verb: 'Open',    x: 470, y: 452, w: 130, h: 92,  walk: [520, 560] },
    { id: 'bell',   label: 'tidebell',          verb: 'Examine', x: 648, y: 238, w: 120, h: 210, walk: [665, 555] },
    { id: 'gull',   label: 'gull on the piling', verb: 'Examine', x: 822, y: 300, w: 130, h: 150, walk: [835, 555] },
    { id: 'boat',   label: 'Sari\u2019s boat',  verb: 'Examine', x: 930, y: 420, w: 210, h: 110, walk: [975, 565] },
    { id: 'door',   label: 'workshop door',     verb: 'Enter',   x: 1092, y: 300, w: 120, h: 220, walk: [1120, 550], goto: 'workshop', enterX: 190 },
  ],
  workshop: [
    { id: 'shelf',  label: 'shelf',             verb: 'Search',  x: 120, y: 170, w: 300, h: 120, walk: [270, 520] },
    { id: 'drawer', label: 'locked drawer',     verb: 'Open',    x: 470, y: 360, w: 190, h: 130, walk: [555, 545] },
    { id: 'barrel', label: 'lamp-oil barrel',   verb: 'Examine', x: 720, y: 380, w: 130, h: 150, walk: [770, 555] },
    { id: 'cat',    label: 'Bimo the cat',      verb: 'Pet',     x: 900, y: 430, w: 130, h: 90,  walk: [935, 550] },
    { id: 'furnace', label: 'little furnace',   verb: 'Examine', x: 1040, y: 300, w: 170, h: 210, walk: [1075, 555] },
    { id: 'out',    label: 'door to the harbour', verb: 'Leave', x: 40,  y: 300, w: 90,  h: 220, walk: [110, 545], goto: 'harbor', enterX: 1080 },
    { id: 'stairs', label: 'stairs to the lamp', verb: 'Climb',  x: 1140, y: 180, w: 110, h: 180, walk: [1160, 530], goto: 'lamp', enterX: 230 },
  ],
  lamp: [
    { id: 'lens',   label: 'great lens',        verb: 'Examine', x: 470, y: 130, w: 340, h: 300, walk: [610, 540] },
    { id: 'lampbase', label: 'lamp reservoir',  verb: 'Examine', x: 560, y: 420, w: 170, h: 110, walk: [640, 560] },
    { id: 'winch',  label: 'rope winch',        verb: 'Examine', x: 930, y: 360, w: 170, h: 160, walk: [990, 555] },
    { id: 'window', label: 'window over the bay', verb: 'Look out', x: 130, y: 120, w: 240, h: 260, walk: [300, 540] },
    { id: 'down',   label: 'stairs down',       verb: 'Descend', x: 1140, y: 330, w: 110, h: 200, walk: [1170, 550], goto: 'workshop', enterX: 1120 },
  ],
};

export function hotspotsFor(state) { return HOTSPOTS[state.scene]; }

function sariTalk(state) {
  const f = state.flags;
  sfx('talk');
  if (!f.metSari) {
    f.metSari = true;
    say(state, 'Sari', 'Nara! Thank the tide you\u2019re awake. The ferry\u2019s an hour out, the tidebell has lost its voice, and your lamp is dark. Bell first, then light \u2014 like your grandmother taught us.', [
      { label: '\u201cWhat happened to the bell?\u201d', action: 'sari-bell' },
      { label: '\u201cI\u2019ll see to the lamp.\u201d', action: 'sari-lamp' },
    ]);
    return;
  }
  if (f.lampLit) { say(state, 'Sari', 'There she is. Bell, light, and home. You keep a good harbour, Nara.'); return; }
  if (f.bellRung && !f.lampOiled) { say(state, 'Sari', 'I heard that bell across the water \u2014 you fixed it! Now the lamp, before the ferry finds the rocks by feel.'); return; }
  if (f.bellFixed) { say(state, 'Sari', 'The clapper\u2019s back? Then ring it, keeper. Let the ferry hear us.'); return; }
  if (has(state, 'clapper')) { say(state, 'Sari', 'You got it back from that thieving gull! Fit it in the bell and ring us awake.'); return; }
  say(state, 'Sari', 'The clapper fell in the night. Something shiny-loving will have it. Check the notice board \u2014 I pinned what I saw.', [
    { label: '\u201cWhat happened to the bell?\u201d', action: 'sari-bell' },
    { label: '\u201cBack to work, then.\u201d', action: 'close' },
  ]);
}

export function dialogueChoice(state, action) {
  const f = state.flags;
  if (action === 'close') { state.dialogue = null; return; }
  if (action === 'sari-bell') {
    say(state, 'Sari', 'Heard a clank at midnight, then gull laughter. Gulls laugh when they\u2019ve stolen something, Nara. Everyone knows that.');
    return;
  }
  if (action === 'sari-lamp') {
    say(state, 'Sari', f.bellRung
      ? 'Good. Oil, a clean lens, and a dry match. The workshop keeps all three, and Bimo keeps the workshop.'
      : 'Lamp second, bell first. The ferry steers by the bell in this fog, and by your light after.');
  }
}

// Using an inventory item on a hotspot. Returns true if it meant something.
export function useItemOn(state, item, spot) {
  const f = state.flags;
  const key = `${item}:${spot.id}`;
  if (key === 'fish:gull') {
    take(state, 'fish'); give(state, 'clapper'); f.tradedFish = true; sfx('gull'); sfx('pickup');
    say(state, 'Nara', 'One salted fish for one stolen clapper. A fair trade, Captain Gull.');
    toast(state, 'Got the bell clapper');
    return true;
  }
  if (key === 'clapper:bell') {
    take(state, 'clapper'); f.bellFixed = true; sfx('pickup');
    say(state, 'Nara', 'In it goes\u2026 and the tidebell has its voice back. One good pull on the rope.');
    toast(state, 'The tidebell can ring again');
    return true;
  }
  if (key === 'key:drawer') {
    f.drawerOpen = true; give(state, 'matches'); sfx('pickup');
    say(state, 'Nara', 'Dry matches, just where Grandmother left them. She trusted drawers more than weather.');
    toast(state, 'Got the dry matches');
    return true;
  }
  if (key === 'flask:barrel') {
    take(state, 'flask'); give(state, 'oil'); sfx('pickup');
    say(state, 'Nara', 'Full to the brim. Sweet oil, no spills, Bimo none the wiser.');
    toast(state, 'Flask filled with lamp oil');
    return true;
  }
  if (key === 'oil:lampbase' || key === 'oil:lens') {
    take(state, 'oil'); f.lampOiled = true; sfx('pickup');
    say(state, 'Nara', 'Oil in the reservoir. Now the lens wants polishing before any flame.');
    toast(state, 'Lamp filled with oil');
    return true;
  }
  if (key === 'cloth:lens') {
    if (!f.lampOiled) { say(state, 'Nara', 'Polish first and I\u2019ll only smear oil over clean glass. Oil, then cloth.'); return true; }
    f.lensClean = true; sfx('pickup');
    say(state, 'Nara', 'There \u2014 the whole bay, upside down in the glass. One match, keeper.');
    toast(state, 'Lens polished bright');
    return true;
  }
  if (key === 'matches:lampbase' || key === 'matches:lens') {
    if (!f.lampOiled) { say(state, 'Nara', 'A match in an empty lamp is just a small, sad firework. Oil first.'); sfx('no'); return true; }
    if (!f.lensClean) { say(state, 'Nara', 'Light it behind a dirty lens and the ferry sees a smudge. Cloth first.'); sfx('no'); return true; }
    if (!f.bellRung) { say(state, 'Nara', 'Bell first, lamp second. Grandmother\u2019s order, and Sari is watching.'); sfx('no'); return true; }
    f.lampLit = true; state.ended = true; sfx('match'); sfx('lamp'); sfx('bell');
    say(state, 'Nara', 'Burn bright, old friend. Bell rung, lamp lit \u2014 come home, ferry.');
    return true;
  }
  if (key === 'fish:cat') {
    say(state, 'Nara', 'Bimo, this fish has a gull\u2019s name on it. Yours is coming at breakfast.');
    return true;
  }
  if (item === 'chart') {
    f.chartRead = true;
    say(state, 'Nara', 'Ferry due at first light, riding the flood tide. Bell first, lamp second, panic never.');
    return true;
  }
  return false;
}

export function examineItem(state, item) {
  if (item === 'chart') { useItemOn(state, 'chart', { id: 'chart' }); return; }
  const lines = {
    key: 'The workshop drawer key. It smells faintly of cloves.',
    fish: 'A gull would trade its whole nest for this.',
    clapper: 'Heavy, round, and exactly bell-shaped on the inside.',
    flask: 'Empty, for now. Lamp oil lives in the workshop barrel.',
    oil: 'Full of sweet-smelling lamp oil. Mind the steps.',
    matches: 'Dry matches. Kept away from sea air and cats.',
    cloth: 'Soft as a moth. Made for lighthouse glass.',
  };
  say(state, 'Nara', lines[item] || 'Useful, probably.');
}

// Plain click on a hotspot (no item armed).
export function interact(state, spot) {
  const f = state.flags;
  switch (spot.id) {
    case 'sari': sariTalk(state); return;
    case 'notice':
      f.readNotice = true; sfx('talk');
      say(state, 'Harbour notice', '\u201cLOST: one bell clapper, midnight. SUSPECT: gull, large, smug, nests on the east piling. REWARD: the keeper\u2019s gratitude. \u2014 S.\u201d');
      return;
    case 'crate':
      if (!f.tookFish) {
        f.tookFish = true; give(state, 'fish'); sfx('pickup');
        say(state, 'Nara', 'Salted fish from yesterday\u2019s catch. Currency of the harbour, if you know a gull.');
        toast(state, 'Got a salted fish');
      } else say(state, 'Nara', 'Empty but for salt and good intentions.');
      return;
    case 'bell':
      if (f.bellRung) { sfx('bell'); say(state, 'Nara', 'Still ringing true. The ferry will have heard that.'); }
      else if (f.bellFixed) {
        f.bellRung = true; sfx('bell');
        say(state, 'Sari', 'THERE it is! Half the bay just sat up in bed. Now the lamp, Nara \u2014 oil, cloth, match.');
        toast(state, 'The tidebell rings across the bay');
      }
      else if (has(state, 'clapper')) say(state, 'Nara', 'The bell is missing exactly the thing in my pocket. Fit the clapper in.');
      else say(state, 'Nara', 'The tidebell, silent as a held breath. Its clapper is gone \u2014 and something out there is laughing.');
      return;
    case 'gull':
      sfx('gull');
      if (f.tradedFish) say(state, 'Nara', 'Captain Gull, retired from crime, rich in fish.');
      else if (has(state, 'fish')) say(state, 'Nara', 'She\u2019s sitting on something round and brass. Offer her the fish, keeper.');
      else say(state, 'Nara', 'A large, smug gull, nesting on something that glints. Gulls trade, if the price is fish.');
      return;
    case 'boat':
      say(state, 'Nara', 'Sari\u2019s boat, paint fresh, lantern trimmed. She was ready before I was. Again.');
      return;
    case 'shelf': {
      const got = [];
      if (!f.tookFlask) { f.tookFlask = true; give(state, 'flask'); got.push('the oil flask'); }
      if (!f.tookCloth) { f.tookCloth = true; give(state, 'cloth'); got.push('the lens cloth'); }
      if (got.length) { sfx('pickup'); say(state, 'Nara', `Shelf of keeper\u2019s tools: ${got.join(' and ')}, right where they belong.`); toast(state, `Got ${got.join(' + ')}`); }
      else say(state, 'Nara', 'Jars, twine, spare wicks, and a tin labelled \u201cDO NOT SHAKE\u201d. I won\u2019t.');
      return;
    }
    case 'drawer':
      if (f.drawerOpen) say(state, 'Nara', 'Empty now but for a spare wick and Grandmother\u2019s handwriting: \u201cbell first.\u201d');
      else if (has(state, 'key')) useItemOn(state, 'key', spot);
      else say(state, 'Nara', 'Locked. The brass key is\u2026 in my pocket, actually. Use it.');
      return;
    case 'barrel':
      if (has(state, 'flask')) useItemOn(state, 'flask', spot);
      else if (has(state, 'oil')) say(state, 'Nara', 'The flask is full. Up the stairs, carefully.');
      else say(state, 'Nara', 'Lamp oil, sweet and golden. I need the flask from the shelf to carry it.');
      return;
    case 'cat':
      f.catPetted++; sfx('cat');
      say(state, 'Nara', f.catPetted === 1
        ? 'Bimo. Supervisor of the workshop, keeper of the warm spot.'
        : f.catPetted === 2 ? 'Yes, yes. You also keep the harbour. We all know.'
        : 'He\u2019s purring in Morse. It says: lamp, lamp, lamp.');
      return;
    case 'furnace':
      say(state, 'Nara', 'The little furnace, banked for the night. It ticks as it cools, like a clock with opinions.');
      return;
    case 'lens':
      if (f.lampLit) say(state, 'Nara', 'The great lens, throwing dawn back at the sea.');
      else if (f.lensClean) say(state, 'Nara', 'Clean glass, full reservoir. One match from morning.');
      else if (f.lampOiled) say(state, 'Nara', 'Salt-filmed and dull. The lens cloth will fix that.');
      else say(state, 'Nara', 'The great lens, salt-filmed and dark. Oil below, cloth across, match last.');
      return;
    case 'lampbase':
      if (f.lampLit) say(state, 'Nara', 'Burning steady. Grandmother would approve of the trim.');
      else if (has(state, 'oil')) useItemOn(state, 'oil', spot);
      else if (f.lampOiled && f.lensClean && has(state, 'matches')) useItemOn(state, 'matches', spot);
      else if (f.lampOiled) say(state, 'Nara', 'Full of oil. Polish the lens, then strike a match.');
      else say(state, 'Nara', 'The reservoir is dry as a sermon. It wants lamp oil from the workshop.');
      return;
    case 'winch':
      say(state, 'Nara', 'The winch that hauls oil and coal up the tower. The rope is older than me and twice as stubborn.');
      return;
    case 'window':
      say(state, 'Nara', f.bellRung
        ? 'Fog, flood tide, and somewhere out there a ferry listening for us. Give it a light to steer by.'
        : 'Fog over the bay, and the ferry somewhere inside it. Bell first, so it can hear us.');
      return;
    default:
      say(state, 'Nara', 'Nothing to do there but admire it.');
  }
}
