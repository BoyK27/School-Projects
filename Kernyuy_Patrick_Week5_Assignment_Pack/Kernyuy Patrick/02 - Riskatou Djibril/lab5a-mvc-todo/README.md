# Lab 5A - MVC Todo App

Student: Riskatou Djibril

## Files
- `model.js` stores the todo data and contains add, toggle, remove, clearDone and remaining methods.
- `view.js` displays the list and remaining count.
- `controller.js` handles clicks and coordinates the model and view.
- `index.html` contains the page and loads the controller as a JavaScript module.
- `answers.txt` contains the short Step 5 explanation.

## Run
Open this folder in VS Code and start `index.html` with the Live Server extension. ES modules should be served over HTTP rather than opened directly as a file.

The model is always updated before the page is rendered. The Clear completed button removes finished todos.
