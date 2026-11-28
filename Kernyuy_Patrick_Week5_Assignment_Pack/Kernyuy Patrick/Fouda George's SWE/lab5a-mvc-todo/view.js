// VIEW: displays the data supplied by the model/controller.
export const view = {
  input: document.querySelector("#todo-input"),
  list: document.querySelector("#list"),
  count: document.querySelector("#count"),

  render(todos, remaining) {
    this.list.innerHTML = todos.map(todo => `
      <li data-id="${todo.id}" class="${todo.done ? "done" : ""}">
        ${todo.text}
        <button class="delete" type="button">x</button>
      </li>
    `).join("");

    this.count.textContent = `${remaining} item(s) left`;
  }
};
