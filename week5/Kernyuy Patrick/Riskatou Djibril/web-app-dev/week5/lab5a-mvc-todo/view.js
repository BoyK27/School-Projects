export const view = {
  input: document.querySelector("#todo-input"),
  list: document.querySelector("#list"),
  count: document.querySelector("#count"),

  render(todos, remaining) {
    let html = "";
    for (const t of todos) {
      const doneClass = t.done ? "done" : "";
      html += `<li data-id="${t.id}" class="${doneClass}">${t.text} <button class="delete">x</button></li>`;
    }
    this.list.innerHTML = html;
    this.count.textContent = `${remaining} item(s) left`;
  }
};
