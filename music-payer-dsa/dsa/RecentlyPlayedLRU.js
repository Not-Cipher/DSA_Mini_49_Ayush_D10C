    export default class RecentlyPlayedLRU {
  constructor(cap = 5) { this.cap = cap; this.map = new Map(); this.order = []; }
  put(key, value) {
    if (this.map.has(key)) {
      this.order = this.order.filter(k => k !== key);
    } else if (this.order.length === this.cap) {
      this.map.delete(this.order.pop());
    }
    this.map.set(key, value);
    this.order.unshift(key);
  }
  toArray() { return this.order.map(k => this.map.get(k)); }
}
