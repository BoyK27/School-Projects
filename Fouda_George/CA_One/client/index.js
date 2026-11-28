const API = "http://localhost:5000/api";

// ── DOM refs ──────────────────────────────────────────────────────────────────
const authSection   = document.getElementById("auth-section");
const notesSection  = document.getElementById("notes-section");
const authForm      = document.getElementById("auth-form");
const authTitle     = document.getElementById("auth-title");
const authBtn       = document.getElementById("auth-btn");
const usernameInput = document.getElementById("username");
const emailInput    = document.getElementById("email");
const passwordInput = document.getElementById("password");
const toggleMsg     = document.getElementById("toggle-msg");
const toggleAuth    = document.getElementById("toggle-auth");
const logoutBtn     = document.getElementById("logout-btn");

const noteForm    = document.getElementById("note-form");
const titleInput  = document.getElementById("title");
const contentInput = document.getElementById("content");
const submitBtn   = document.getElementById("submit-btn");
const notesList   = document.getElementById("notes-list");

// ── State ─────────────────────────────────────────────────────────────────────
let isRegister = false;
let editId     = null;
let token      = localStorage.getItem("token") || null;

// ── Show / hide sections ──────────────────────────────────────────────────────
function showNotes() {
  authSection.classList.add("hidden");
  notesSection.classList.remove("hidden");
  loadNotes();
}

function showAuth() {
  notesSection.classList.add("hidden");
  authSection.classList.remove("hidden");
  resetNoteForm();
}

// ── Auto-login if token saved ─────────────────────────────────────────────────
if (token) showNotes();

// ── Toggle Login ↔ Register ───────────────────────────────────────────────────
toggleAuth.addEventListener("click", (e) => {
  e.preventDefault();
  isRegister = !isRegister;
  authTitle.textContent  = isRegister ? "Register" : "Login";
  authBtn.textContent    = isRegister ? "Register" : "Login";
  toggleMsg.textContent  = isRegister ? "Already have an account?" : "Don't have an account?";
  toggleAuth.textContent = isRegister ? "Login" : "Register";
  usernameInput.classList.toggle("hidden", !isRegister);
  usernameInput.required = isRegister;
  authForm.reset();
  clearMsg();
});

// ── Auth submit ───────────────────────────────────────────────────────────────
authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMsg();

  const payload = {
    email:    emailInput.value.trim(),
    password: passwordInput.value,
  };
  if (isRegister) payload.username = usernameInput.value.trim();

  const endpoint = isRegister ? "/auth/register" : "/auth/login";
  authBtn.disabled = true;
  authBtn.textContent = isRegister ? "Registering…" : "Logging in…";

  try {
    const res  = await fetch(API + endpoint, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg(data.error || "Something went wrong.", "error");
      return;
    }

    token = data.token;
    localStorage.setItem("token", token);
    authForm.reset();
    showNotes();
  } catch {
    showMsg("Cannot reach server. Is it running on port 5000?", "error");
  } finally {
    authBtn.disabled    = false;
    authBtn.textContent = isRegister ? "Register" : "Login";
  }
});

// ── Logout ────────────────────────────────────────────────────────────────────
logoutBtn.addEventListener("click", () => {
  token = null;
  localStorage.removeItem("token");
  notesList.innerHTML = "";
  showAuth();
});

// ── Load notes ────────────────────────────────────────────────────────────────
async function loadNotes() {
  notesList.innerHTML = "<p class='loading'>Loading…</p>";
  try {
    const res  = await fetch(API + "/notes", {
      headers: { Authorization: "Bearer " + token },
    });

    if (res.status === 401) { token = null; localStorage.removeItem("token"); showAuth(); return; }

    const notes = await res.json();
    renderNotes(notes);
  } catch {
    notesList.innerHTML = "<p class='msg error'>Could not load notes.</p>";
  }
}

// ── Render notes ──────────────────────────────────────────────────────────────
function renderNotes(notes) {
  if (!notes.length) {
    notesList.innerHTML = "<p class='empty'>No notes yet. Add one above!</p>";
    return;
  }

  notesList.innerHTML = notes.map((n) => `
    <div class="note-row" data-id="${n._id}">
      <a class="note-title-link" href="note.html?id=${n._id}">${esc(n.title)}</a>
      <div class="actions">
        <button class="edit-btn">Edit</button>
        <button class="del delete-btn">Delete</button>
      </div>
    </div>
  `).join("");
}

// ── Note form submit (create / update) ───────────────────────────────────────
noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearMsg();

  const noteData = {
    title:   titleInput.value.trim(),
    content: contentInput.value.trim(),
  };

  submitBtn.disabled    = true;
  const original        = submitBtn.textContent;
  submitBtn.textContent = editId ? "Updating…" : "Adding…";

  try {
    const res = await fetch(
      API + "/notes" + (editId ? "/" + editId : ""),
      {
        method:  editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization:  "Bearer " + token,
        },
        body: JSON.stringify(noteData),
      }
    );
    const data = await res.json();

    if (!res.ok) { showMsg(data.error || "Failed to save.", "error"); return; }

    resetNoteForm();
    loadNotes();
  } catch {
    showMsg("Network error.", "error");
  } finally {
    submitBtn.disabled    = false;
    submitBtn.textContent = original;
  }
});

// ── Note list click (edit / delete) ──────────────────────────────────────────
notesList.addEventListener("click", async (e) => {
  const noteEl = e.target.closest(".note-row");
  if (!noteEl) return;
  const id = noteEl.dataset.id;

  // Edit
  if (e.target.classList.contains("edit-btn")) {
    editId                = id;
    const row             = e.target.closest(".note-row");
    titleInput.value      = row.querySelector(".note-title-link").textContent;
    contentInput.value    = "";          // content not in list; fetch it
    submitBtn.textContent = "Update Note";
    // fetch the full note so the content field is populated
    fetch(API + "/notes", { headers: { Authorization: "Bearer " + token } })
      .then((r) => r.json())
      .then((notes) => {
        const found = notes.find((n) => n._id === id);
        if (found) contentInput.value = found.content;
        titleInput.focus();
      });
  }

  // Delete
  if (e.target.classList.contains("delete-btn")) {
    if (!confirm("Delete this note?")) return;

    try {
      const res = await fetch(API + "/notes/" + id, {
        method:  "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) loadNotes();
      else {
        const d = await res.json();
        showMsg(d.error || "Delete failed.", "error");
      }
    } catch {
      showMsg("Network error.", "error");
    }
  }
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function resetNoteForm() {
  editId                = null;
  noteForm.reset();
  submitBtn.textContent = "Add Note";
  clearMsg();
}

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ── Inline message (error / info) ─────────────────────────────────────────────
function showMsg(text, type = "error") {
  let el = document.getElementById("inline-msg");
  if (!el) {
    el = document.createElement("p");
    el.id = "inline-msg";
    // insert after the form that's visible
    authSection.contains(authForm)
      ? authForm.after(el)
      : noteForm.after(el);
  }
  el.textContent  = text;
  el.className    = "msg " + type;
}
function clearMsg() {
  const el = document.getElementById("inline-msg");
  if (el) el.remove();
}
