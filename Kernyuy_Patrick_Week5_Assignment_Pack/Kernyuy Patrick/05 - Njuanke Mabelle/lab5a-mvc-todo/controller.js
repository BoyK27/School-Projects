// CONTROLLER: handles user actions and coordinates model + view.
import { model } from "./model.js";
import { view } from "./view.js";

function refresh() {
  view.render(model.todos, model.remaining());
}

function handleAdd() {
  const text = view.input.value.trim();
  if (text === "") return;

  model.add(text);
  view.input.value = "";
  refresh();
}

function handleListClick(event) {
  const listItem = event.target.closest("li");
  if (!listItem) return;

  const id = Number(listItem.dataset.id);
  if (event.target.classList.contains("delete")) {
    model.remove(id);
  } else {
    model.toggle(id);
  }
  refresh();
}

function handleClear() {
  model.clearDone();
  refresh();
}

document.querySelector("#add-btn").addEventListener("click", handleAdd);
document.querySelector("#clear-btn").addEventListener("click", handleClear);
view.input.addEventListener("keydown", event => {
  if (event.key === "Enter") handleAdd();
});
view.list.addEventListener("click", handleListClick);
refresh();
