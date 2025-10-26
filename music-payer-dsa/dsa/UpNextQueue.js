export default class UpNextQueue {
  constructor() { this.q = []; }
  enqueue(track) { this.q.push(track); }
  dequeue() { return this.q.length ? this.q.shift() : null; }
  isEmpty() { return this.q.length === 0; }
  toArray() { return [...this.q]; }
}
