const API = "http://localhost:5000/api";

// ── Get note id from URL ───────────────────────────────────────────────────────
const params = new URLSearchParams(window.location.search);
const id     = params.get("id");
const token  = localStorage.getItem("token");

// Redirect if not logged in or no id
if (!token || !id) {
  window.location.href = "index.html";
}

// ── DOM refs ──────────────────────────────────────────────────────────────────
const noteView    = document.getElementById("note-view");
const editView    = document.getElementById("edit-view");
const viewTitle   = document.getElementById("view-title");
const viewContent = document.getElementById("view-content");
const editBtn     = document.getElementById("edit-btn");
const deleteBtn   = document.getElementById("delete-btn");
const editForm    = document.getElementById("edit-form");
const editTitle   = document.getElementById("edit-title");
const editContent = document.getElementById("edit-content");
const saveBtn     = document.getElementById("save-btn");
const cancelBtn   = document.getElementById("cancel-btn");
const noteMsg     = document.getElementById("note-msg");

// ── Load the note ─────────────────────────────────────────────────────────────
async function loadNote() {
  try {
    // GET all notes then find by id (server has no GET /notes/:id yet)
    const res   = await fetch(API + "/notes", {
      headers: { Authorization: "Bearer " + token },
    });

    if (res.status === 401) { window.location.href = "index.html"; return; }

    const notes = await res.json();
    const note  = notes.find((n) => n._id === id);

    if (!note) {
      viewTitle.textContent   = "Note not found.";
      viewContent.textContent = "";
      editBtn.disabled = deleteBtn.disabled = true;
      return;
    }

    viewTitle.textContent   = note.title;
    viewContent.textContent = note.content;
    document.title          = note.title;
  } catch {
    viewTitle.textContent = "Could not load note.";
  }
}

loadNote();

// ── Edit button — switch to edit view ─────────────────────────────────────────
editBtn.addEventListener("click", () => {
  editTitle.value   = viewTitle.textContent;
  editContent.value = viewContent.textContent;
  noteView.classList.add("hidden");
  editView.classList.remove("hidden");
  editTitle.focus();
});

// ── Cancel — switch back to read view ─────────────────────────────────────────
cancelBtn.addEventListener("click", () => {
  editView.classList.add("hidden");
  noteView.classList.remove("hidden");
  noteMsg.textContent = "";
});

// ── Save edit ─────────────────────────────────────────────────────────────────
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  noteMsg.textContent = "";

  const title   = editTitle.value.trim();
  const content = editContent.value.trim();
  if (!title || !content) {
    noteMsg.textContent = "Both fields are required.";
    return;
  }

  saveBtn.disabled    = true;
  saveBtn.textContent = "Saving…";

  try {
    const res  = await fetch(API + "/notes/" + id, {
      method:  "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization:  "Bearer " + token,
      },
      body: JSON.stringify({ title, content }),
    });
    const data = await res.json();

    if (!res.ok) {
      noteMsg.textContent = data.error || "Failed to save.";
      return;
    }

    // Update read view
    viewTitle.textContent   = data.title;
    viewContent.textContent = data.content;
    document.title          = data.title;

    editView.classList.add("hidden");
    noteView.classList.remove("hidden");
  } catch {
    noteMsg.textContent = "Network error.";
  } finally {
    saveBtn.disabled    = false;
    saveBtn.textContent = "Save";
  }
});

// ── Delete ────────────────────────────────────────────────────────────────────
deleteBtn.addEventListener("click", async () => {
  if (!confirm("Delete this note?")) return;

  deleteBtn.disabled    = true;
  deleteBtn.textContent = "Deleting…";

  try {
    const res = await fetch(API + "/notes/" + id, {
      method:  "DELETE",
      headers: { Authorization: "Bearer " + token },
    });

    if (res.ok) {
      window.location.href = "index.html";
    } else {
      const data = await res.json();
      noteMsg.textContent   = data.error || "Delete failed.";
      deleteBtn.disabled    = false;
      deleteBtn.textContent = "Delete";
    }
  } catch {
    noteMsg.textContent   = "Network error.";
    deleteBtn.disabled    = false;
    deleteBtn.textContent = "Delete";
  }
});
