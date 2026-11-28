import { model } from "./model.js";
import { view } from "./view.js";

function refresh() {
  view.render(model.todos, model.remaining());
}

function handleAdd() {
  const text = view.input.value.trim();
  if (!text) return;
  model.add(text);
  view.input.value = "";
  refresh();
}

function handleListClick(event) {
  const li = event.target.closest("li");
  if (!li) return;
  const id = Number(li.dataset.id);
  if (event.target.classList.contains("delete")) {
    model.remove(id);
  } else {
    model.toggle(id);
  }
  refresh();
}

function handleClearFinished() {
  model.clearFinished();
  refresh();
}

document.querySelector("#add-btn").addEventListener("click", handleAdd);
document.querySelector("#clear-btn").addEventListener("click", handleClearFinished);
view.list.addEventListener("click", handleListClick);
refresh();
