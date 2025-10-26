export default class DoublyLinkedList {
  constructor() {
    this.head = this.tail = this.cursor = null;
  }
  append(value) {
    const node = { value, prev: this.tail, next: null };
    if (!this.head) this.head = this.tail = this.cursor = node;
    else {
      this.tail.next = node; node.prev = this.tail; this.tail = node;
    }
  }
  next() { if (this.cursor && this.cursor.next) this.cursor = this.cursor.next; }
  prev() { if (this.cursor && this.cursor.prev) this.cursor = this.cursor.prev; }
  moveToValue(title) {
    let n = this.head;
    while (n) { if (n.value.title === title) { this.cursor = n; break; } n = n.next; }
  }
  moveToIndex(idx) {
    let n = this.head, i = 0;
    while (n && i < idx) { n = n.next; i++; }
    if (n) this.cursor = n;
  }
  toArray() {
    const arr = [];
    let n = this.head;
    while (n) { arr.push(n.value); n = n.next; }
    return arr;
  }
}
