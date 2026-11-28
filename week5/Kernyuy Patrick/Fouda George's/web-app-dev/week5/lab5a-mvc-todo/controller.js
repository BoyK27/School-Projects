import { model } from "./model.js";
import { view } from "./view.js";

function renderApp() {
  view.render(model.todos, model.remaining());
}

function addTodo() {
  const value = view.input.value.trim();
  if (!value) return;
  model.add(value);
  view.input.value = "";
  renderApp();
}

function clickList(e) {
  const li = e.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);
  if (e.target.classList.contains("delete")) {
    model.remove(id);
  } else {
    model.toggle(id);
  }
  renderApp();
}

function clearCompletedTodos() {
  model.removeCompleted();
  renderApp();
}

document.querySelector("#add-btn").addEventListener("click", addTodo);
document.querySelector("#clear-btn").addEventListener("click", clearCompletedTodos);
view.list.addEventListener("click", clickList);
renderApp();
