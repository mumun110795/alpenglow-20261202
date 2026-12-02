// Keyboard state: held keys for the loop, pressed-this-frame edges for
// one-shot actions (tricks, shoves, menu picks).

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) this.pressed.add(e.code);
      this.held.add(e.code);
    });
    addEventListener('keyup', (e) => this.held.delete(e.code));
    addEventListener('blur', () => { this.held.clear(); this.pressed.clear(); });
  }
  down(...codes) { return codes.some((c) => this.held.has(c)); }
  hit(...codes) { return codes.some((c) => this.pressed.has(c)); }
  endFrame() { this.pressed.clear(); }
}

// Named controls, one place: the HUD prints these and the loop reads these.
export const KEYS = {
  leanBack: ['ArrowLeft', 'KeyA'],
  leanFwd: ['ArrowRight', 'KeyD'],
  crouch: ['ArrowDown', 'KeyS'],
  pump: ['ArrowUp', 'KeyW'],
  boost: ['ShiftLeft', 'ShiftRight'],
  shove: ['KeyE', 'KeyJ'],
  trick: ['Space'],
  trickAlt: ['KeyF'],
  confirm: ['Enter', 'Space'],
  pickLeft: ['Digit1', 'ArrowLeft'],
  pickRight: ['Digit2', 'ArrowRight'],
};
