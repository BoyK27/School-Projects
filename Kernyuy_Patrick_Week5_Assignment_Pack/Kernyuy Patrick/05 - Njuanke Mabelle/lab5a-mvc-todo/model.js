// MODEL: stores todos and applies data changes only.
export const model = {
  todos: [],

  add(text) {
    this.todos.push({ id: Date.now(), text, done: false });
  },

  toggle(id) {
    const todo = this.todos.find(item => item.id === id);
    if (todo) {
      todo.done = !todo.done;
    }
  },

  remove(id) {
    this.todos = this.todos.filter(item => item.id !== id);
  },

  clearDone() {
    this.todos = this.todos.filter(item => !item.done);
  },

  remaining() {
    return this.todos.filter(item => !item.done).length;
  }
};
