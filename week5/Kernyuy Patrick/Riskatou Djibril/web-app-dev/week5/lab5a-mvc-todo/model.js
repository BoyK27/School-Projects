export const model = {
  todos: [],

  add(text) {
    const newItem = { id: Date.now(), text: text, done: false };
    this.todos.push(newItem);
  },

  toggle(id) {
    const item = this.todos.find(t => t.id === id);
    if (item) {
      item.done = !item.done;
    }
  },

  remove(id) {
    this.todos = this.todos.filter(t => t.id !== id);
  },

  clearCompleted() {
    this.todos = this.todos.filter(t => t.done === false);
  },

  remaining() {
    return this.todos.filter(t => t.done === false).length;
  }
};
