export const model = {
  todos: [],

  add(text) {
    this.todos.push({ id: Date.now(), text, done: false });
  },

  toggle(id) {
    const found = this.todos.find(item => item.id === id);
    if (found) found.done = !found.done;
  },

  remove(id) {
    this.todos = this.todos.filter(item => item.id !== id);
  },

  removeCompleted() {
    this.todos = this.todos.filter(item => !item.done);
  },

  remaining() {
    return this.todos.filter(item => !item.done).length;
  }
};
