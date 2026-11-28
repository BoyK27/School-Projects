export const model = {
  todos: [],

  add(text) {
    this.todos.push({ id: Date.now(), text, done: false });
  },

  toggle(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) todo.done = !todo.done;
  },

  remove(id) {
    this.todos = this.todos.filter(t => t.id !== id);
  },

  clearFinished() {
    this.todos = this.todos.filter(t => !t.done);
  },

  remaining() {
    return this.todos.filter(t => !t.done).length;
  }
};
