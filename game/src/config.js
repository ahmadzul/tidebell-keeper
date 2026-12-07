// Shared constants for The Tidebell Keeper: stage size, palette, item names.

export const W = 1280;
export const H = 720;
export const SCENE_H = 606;          // painted scene; inventory strip below
export const WALK = { x0: 70, x1: 1210, y0: 468, y1: 588 };

export const INK = '#17203a';
export const PAPER = '#f6ead2';
export const GOLD = '#f2b544';
export const TEAL = '#2e7f86';

export const ITEMS = {
  chart:   { name: 'Tide chart',    blurb: 'Ferry due at first light. Bell first, lamp second, panic never.' },
  key:     { name: 'Brass key',     blurb: 'The workshop drawer key. It smells faintly of cloves.' },
  fish:    { name: 'Salted fish',   blurb: 'A gull would trade its whole nest for this.' },
  clapper: { name: 'Bell clapper',  blurb: 'Heavy, round, and exactly bell-shaped on the inside.' },
  flask:   { name: 'Oil flask',     blurb: 'Empty, for now. Lamp oil lives in the workshop barrel.' },
  oil:     { name: 'Flask of oil',  blurb: 'Full of sweet-smelling lamp oil.' },
  matches: { name: 'Dry matches',   blurb: 'Kept dry in the drawer, away from sea air and cats.' },
  cloth:   { name: 'Lens cloth',    blurb: 'Soft as a moth. Made for lighthouse glass.' },
};

export const SCENE_NAMES = {
  harbor: 'Karang Bay harbour',
  workshop: 'The keeper\u2019s workshop',
  lamp: 'The lamp room',
};
