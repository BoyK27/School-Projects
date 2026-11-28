export const view = {
  input: document.querySelector("#todo-input"),
  list: document.querySelector("#list"),
  count: document.querySelector("#count"),

  render(todos, remaining) {
    this.list.innerHTML = todos
      .map(t => `
        <li data-id="${t.id}" class="${t.done ? "done" : ""}">
          ${t.text} <button class="delete">x</button>
        </li>`)
      .join("");
    this.count.textContent = `${remaining} item(s) left`;
  }
};
