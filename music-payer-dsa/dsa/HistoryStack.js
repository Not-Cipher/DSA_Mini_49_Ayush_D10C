export default class HistoryStack {
  constructor(cap = 10) { this.s = []; this.cap = cap; }
  push(track) { this.s.push(track); if (this.s.length > this.cap) this.s.shift(); }
  pop() { return this.s.length ? this.s.pop() : null; }
  toArray() { return [...this.s]; }
}
