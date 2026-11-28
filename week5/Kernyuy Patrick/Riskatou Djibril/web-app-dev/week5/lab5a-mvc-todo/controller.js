import { model } from "./model.js";
import { view } from "./view.js";

function updateScreen() {
  view.render(model.todos, model.remaining());
}

function onAddClick() {
  const text = view.input.value.trim();
  if (text === "") return;
  model.add(text);
  view.input.value = "";
  updateScreen();
}

function onListClick(event) {
  const li = event.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (event.target.classList.contains("delete")) {
    model.remove(id);
  } else {
    model.toggle(id);
  }
  updateScreen();
}

function onClearCompleted() {
  model.clearCompleted();
  updateScreen();
}

document.querySelector("#add-btn").addEventListener("click", onAddClick);
document.querySelector("#clear-done-btn").addEventListener("click", onClearCompleted);
view.list.addEventListener("click", onListClick);
updateScreen();
