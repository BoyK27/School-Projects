import {
  createBook,
  deleteBook,
  fetchBooks,
  getAuthState,
  loginUser,
  logoutUser,
  registerUser,
  updateBookStatus
} from "./api.js";
import { renderBookDetails, renderCatalog, showToast, updateAuthButton } from "./ui.js";

const SAVED_STORAGE_KEY = "campusbooks_saved_ids";

function loadSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return new Set(["3"]);
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return new Set(parsed.map(String));
  } catch {
    // Ignore storage issues in restricted contexts
  }
  return new Set(["3"]);
}

function persistSavedIds(savedSet) {
  try {
    localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify([...savedSet]));
  } catch {
    // Ignore storage issues in restricted contexts
  }
}

const state = {
  books: [],
  isLoading: true,
  loadError: null,
  query: "",
  course: "All subjects",
  condition: "Any condition",
  status: "all",
  maxPrice: "",
  sortBy: "newest",
  savedOnly: false,
  savedIds: loadSavedIds(),
  authMode: "login",
  activeBookId: null
};

// --- Modern Web Guidance: Accessible Validation & ARIA Sync ---
function initFormValidation() {
  const supportsUserInvalid = CSS.supports("selector(:user-invalid)");
  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.className = "visually-hidden";
  document.body.append(announcer);

  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const announceError = (el) => {
    const errorEl = document.getElementById(el.dataset.error);
    if (!errorEl) return;
    const label = el.labels?.[0] ? `${el.labels[0].textContent.replace("*", "").trim()}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + errorEl.textContent.trim();
    }, 500);
  };

  const isFieldInvalid = (el) => {
    if (el.classList.contains("user-invalid-fallback")) return true;
    if (supportsUserInvalid) return el.matches(":user-invalid");
    return false;
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.("input, select, textarea") || !el.dataset.error) return;
    const invalid = isFieldInvalid(el);
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  const updateFallback = (el) => {
    if (!el.checkValidity || !el.dataset.error) return;
    const valid = el.validity.valid;
    el.classList.toggle("user-invalid-fallback", !valid);
    el.classList.toggle("user-valid-fallback", valid);
  };

  document.querySelectorAll("[data-error]").forEach((el) => {
    el.setAttribute("aria-invalid", "false");
  });

  document.addEventListener(
    "blur",
    (e) => {
      const el = e.target;
      if (!el.matches?.("input, select, textarea") || !el.dataset.error) return;
      const entry = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      entry.hasBlurred = true;
      dirtyState.set(el, entry);
      if (entry.hasInteracted) updateFallback(el);
      syncAria(el, true);
    },
    true
  );

  document.addEventListener("input", (e) => {
    const el = e.target;
    if (!el.matches?.("input, select, textarea") || !el.dataset.error) return;
    const entry = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
    entry.hasInteracted = true;
    dirtyState.set(el, entry);
    if (entry.hasBlurred) updateFallback(el);
    if (el.hasAttribute("aria-invalid")) syncAria(el, false);
  });

  document.addEventListener(
    "change",
    (e) => {
      const el = e.target;
      if (!el.matches?.("input, select, textarea") || !el.dataset.error) return;
      const entry = dirtyState.get(el) || { hasInteracted: false, hasBlurred: false };
      entry.hasInteracted = true;
      dirtyState.set(el, entry);
      if (entry.hasBlurred) updateFallback(el);
      syncAria(el, true);
    },
    true
  );

  document.addEventListener(
    "invalid",
    (e) => {
      const el = e.target;
      if (!el.dataset?.error) return;
      dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
      updateFallback(el);
      announced.add(el);
      syncAria(el, false);
    },
    true
  );

  document.addEventListener(
    "reset",
    (e) => {
      setTimeout(() => {
        if (!e.target?.elements) return;
        for (const el of e.target.elements) {
          dirtyState.delete(el);
          el.classList?.remove("user-invalid-fallback", "user-valid-fallback");
          if (el.dataset?.error) syncAria(el, false);
        }
      });
    },
    true
  );

  return {
    validateForm(form) {
      const valid = form.checkValidity();
      if (!valid) {
        const firstInvalid = form.querySelector(":invalid");
        firstInvalid?.focus();
      }
      return valid;
    }
  };
}

// --- Native <dialog> setup with light-dismiss fallback ---
function setupDialogs() {
  const dialogs = document.querySelectorAll("dialog.modal");
  const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;

  for (const dialog of dialogs) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });

    if (!supportsClosedBy) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      dialog.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e)) dialog.close();
      });
    }
  }
}

// --- Filtering & Rendering ---
function getFilteredBooks() {
  const query = state.query.trim().toLowerCase();
  const maxPrice = state.maxPrice ? Number(state.maxPrice) : null;

  const filtered = state.books.filter((book) => {
    const haystack = `${book.title} ${book.author} ${book.course}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    const matchesCourse = state.course === "All subjects" || book.course === state.course;
    const matchesCondition = state.condition === "Any condition" || book.condition === state.condition;
    const matchesStatus =
      state.status === "all" ||
      (state.status === "available" && !book.sold) ||
      (state.status === "sold" && book.sold);
    const matchesPrice = maxPrice === null || Number.isNaN(maxPrice) || book.price <= maxPrice;
    const matchesSaved = !state.savedOnly || state.savedIds.has(String(book.id));
    return matchesQuery && matchesCourse && matchesCondition && matchesStatus && matchesPrice && matchesSaved;
  });

  if (state.sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  return filtered;
}

function updateView() {
  const visibleBooks = getFilteredBooks();
  renderCatalog({
    books: visibleBooks,
    savedIds: state.savedIds,
    isLoading: state.isLoading,
    loadError: state.loadError
  });
}

async function loadAllBooks() {
  state.isLoading = true;
  state.loadError = null;
  updateView();

  try {
    state.books = await fetchBooks();
  } catch (error) {
    state.loadError = error.message || "Could not load textbooks.";
  } finally {
    state.isLoading = false;
    updateView();
  }
}

function syncSearchInputs(value) {
  state.query = value;
  const heroInput = document.querySelector("#heroSearch");
  const listInput = document.querySelector("#listSearch");
  if (heroInput.value !== value) heroInput.value = value;
  if (listInput.value !== value) listInput.value = value;
  updateView();
}

function toggleSave(bookId) {
  const key = String(bookId);
  let savedNow = false;
  if (state.savedIds.has(key)) {
    state.savedIds.delete(key);
    showToast("Removed from saved books");
  } else {
    state.savedIds.add(key);
    savedNow = true;
    showToast("Book saved for later");
  }
  persistSavedIds(state.savedIds);
  updateView();
  return savedNow;
}

// --- Auth Modal Mode ---
function setAuthMode(mode) {
  state.authMode = mode;
  const isRegister = mode === "register";

  document.querySelector("#tabLogin").classList.toggle("is-active", !isRegister);
  document.querySelector("#tabLogin").setAttribute("aria-pressed", String(!isRegister));
  document.querySelector("#tabRegister").classList.toggle("is-active", isRegister);
  document.querySelector("#tabRegister").setAttribute("aria-pressed", String(isRegister));

  document.querySelector("#authEyebrow").textContent = isRegister ? "Join CampusBooks" : "Welcome back";
  document.querySelector("#loginTitle").textContent = isRegister
    ? "Create your student account"
    : "Log in to CampusBooks";
  document.querySelector("#authSubtitle").textContent = isRegister
    ? "Register to list textbooks, message sellers, and manage your sales."
    : "Save books, contact sellers, and manage your listings.";
  document.querySelector("#authSubmitBtn").textContent = isRegister ? "Create account" : "Log in";

  const nameField = document.querySelector("#registerNameField");
  const nameInput = document.querySelector("#authName");
  nameField.hidden = !isRegister;
  nameInput.disabled = !isRegister;
  nameInput.required = isRegister;

  document.querySelector("#authPassword").autocomplete = isRegister ? "new-password" : "current-password";

  const alertBox = document.querySelector("#authFormError");
  alertBox.hidden = true;
  alertBox.textContent = "";
}

// --- Initialize App ---
const validation = initFormValidation();
setupDialogs();

const loginDialog = document.querySelector("#loginDialog");
const sellDialog = document.querySelector("#sellDialog");
const bookDetailDialog = document.querySelector("#bookDetailDialog");

// Search & Filter Events
document.querySelector("#heroSearchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  syncSearchInputs(document.querySelector("#heroSearch").value);
  document.querySelector("#browse").scrollIntoView({ behavior: "smooth" });
});

document.querySelector("#heroSearch").addEventListener("keydown", (event) => {
  if (event.isComposing) return;
  if (event.key === "Enter") {
    event.preventDefault();
    document.querySelector("#heroSearchForm").requestSubmit();
  }
});

document.querySelector("#listSearch").addEventListener("input", (event) => {
  syncSearchInputs(event.target.value);
});

document.querySelector("#filterForm").addEventListener("submit", (event) => {
  event.preventDefault();
});

document.querySelector("#subjectFilter").addEventListener("change", (event) => {
  state.course = event.target.value;
  updateView();
});

document.querySelector("#conditionFilter").addEventListener("change", (event) => {
  state.condition = event.target.value;
  updateView();
});

const moreFiltersBtn = document.querySelector("#moreFiltersButton");
const advancedPanel = document.querySelector("#advancedFiltersPanel");
moreFiltersBtn.addEventListener("click", () => {
  const expanded = moreFiltersBtn.getAttribute("aria-expanded") === "true";
  moreFiltersBtn.setAttribute("aria-expanded", String(!expanded));
  advancedPanel.hidden = expanded;
});

document.querySelector("#statusFilter").addEventListener("change", (event) => {
  state.status = event.target.value;
  updateView();
});

document.querySelector("#maxPriceFilter").addEventListener("input", (event) => {
  state.maxPrice = event.target.value;
  updateView();
});

document.querySelector("#sortFilter").addEventListener("change", (event) => {
  state.sortBy = event.target.value;
  updateView();
});

function clearAllFilters() {
  state.query = "";
  state.course = "All subjects";
  state.condition = "Any condition";
  state.status = "all";
  state.maxPrice = "";
  state.sortBy = "newest";
  state.savedOnly = false;

  document.querySelector("#heroSearch").value = "";
  document.querySelector("#listSearch").value = "";
  document.querySelector("#subjectFilter").value = state.course;
  document.querySelector("#conditionFilter").value = state.condition;
  document.querySelector("#statusFilter").value = state.status;
  document.querySelector("#maxPriceFilter").value = "";
  document.querySelector("#sortFilter").value = state.sortBy;

  const savedBtn = document.querySelector("#savedFilter");
  savedBtn.classList.remove("active");
  savedBtn.setAttribute("aria-pressed", "false");

  updateView();
}

document.querySelector("#resetAdvancedFilters").addEventListener("click", clearAllFilters);
document.querySelector("#clearFilters").addEventListener("click", clearAllFilters);
document.querySelector("#retryLoadButton").addEventListener("click", loadAllBooks);

document.querySelector("#savedFilter").addEventListener("click", (event) => {
  state.savedOnly = !state.savedOnly;
  event.currentTarget.classList.toggle("active", state.savedOnly);
  event.currentTarget.setAttribute("aria-pressed", String(state.savedOnly));
  updateView();
});

// Book Grid Delegation (Save Heart & Open Detail Modal)
document.querySelector("#bookGrid").addEventListener("click", (event) => {
  const saveBtn = event.target.closest("[data-save-id]");
  if (saveBtn) {
    toggleSave(saveBtn.dataset.saveId);
    return;
  }

  const cardBtn = event.target.closest("[data-book-id]");
  if (cardBtn) {
    const book = state.books.find((item) => String(item.id) === cardBtn.dataset.bookId);
    if (!book) return;
    state.activeBookId = String(book.id);
    renderBookDetails(book, state.savedIds.has(state.activeBookId));
    bookDetailDialog.showModal();
  }
});

// Header & Banner Triggers
document.querySelector("#loginButton").addEventListener("click", () => {
  if (getAuthState().loggedIn) {
    logoutUser();
    updateAuthButton(false);
    showToast("You have been logged out");
  } else {
    setAuthMode("login");
    loginDialog.showModal();
  }
});

for (const selector of ["#sellButton", "#bannerSellButton"]) {
  document.querySelector(selector).addEventListener("click", () => {
    const errBox = document.querySelector("#sellFormError");
    errBox.hidden = true;
    errBox.textContent = "";
    sellDialog.showModal();
  });
}

// Auth Modal Events
document.querySelector("#tabLogin").addEventListener("click", () => setAuthMode("login"));
document.querySelector("#tabRegister").addEventListener("click", () => setAuthMode("register"));

const passwordInput = document.querySelector("#authPassword");
const togglePasswordBtn = document.querySelector("#togglePasswordBtn");
togglePasswordBtn.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePasswordBtn.setAttribute("aria-pressed", String(!showing));
  togglePasswordBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
});

document.querySelector("#loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const alertBox = document.querySelector("#authFormError");
  alertBox.hidden = true;
  alertBox.textContent = "";

  if (!validation.validateForm(form)) return;

  const submitBtn = document.querySelector("#authSubmitBtn");
  submitBtn.disabled = true;

  try {
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const name = String(data.get("name") || "").trim();

    if (state.authMode === "register") {
      await registerUser({ name, email, password });
      showToast("Account created — welcome to CampusBooks");
    } else {
      await loginUser({ email, password });
      showToast("Welcome back to CampusBooks");
    }

    form.reset();
    updateAuthButton(true);
    loginDialog.close();
  } catch (error) {
    alertBox.textContent = error.message || "Authentication failed.";
    alertBox.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

// Sell Modal Events
document.querySelector("#sellForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const alertBox = document.querySelector("#sellFormError");
  alertBox.hidden = true;
  alertBox.textContent = "";

  if (!validation.validateForm(form)) return;

  const submitBtn = document.querySelector("#sellSubmitBtn");
  submitBtn.disabled = true;

  try {
    const data = new FormData(form);
    const created = await createBook({
      title: String(data.get("title") || "").trim(),
      author: String(data.get("author") || "").trim(),
      course: String(data.get("course") || "Computer Science"),
      condition: String(data.get("condition") || "Good"),
      price: Number(data.get("price"))
    });

    state.books.unshift(created);
    form.reset();
    sellDialog.close();
    updateView();
    document.querySelector("#browse").scrollIntoView({ behavior: "smooth" });
    showToast("Your book is now listed");
  } catch (error) {
    alertBox.textContent = error.status === 401 ? "Please log in first" : error.message || "Could not list book.";
    alertBox.hidden = false;
  } finally {
    submitBtn.disabled = false;
  }
});

// Book Detail Modal Events
document.querySelector("#detailSaveBtn").addEventListener("click", () => {
  if (!state.activeBookId) return;
  const savedNow = toggleSave(state.activeBookId);
  const saveBtn = document.querySelector("#detailSaveBtn");
  saveBtn.textContent = savedNow ? "Saved" : "Save book";
  saveBtn.setAttribute("aria-pressed", String(savedNow));
});

document.querySelector("#detailMessageBtn").addEventListener("click", () => {
  const form = document.querySelector("#messageSellerForm");
  form.hidden = !form.hidden;
  if (!form.hidden) {
    document.querySelector("#meetupLocation").focus();
  }
});

document.querySelector("#cancelMessageBtn").addEventListener("click", () => {
  document.querySelector("#messageSellerForm").hidden = true;
});

document.querySelector("#messageSellerForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const msg = document.querySelector("#meetupLocation").value.trim();
  if (!msg) return;
  event.currentTarget.reset();
  event.currentTarget.hidden = true;
  showToast("Meetup message sent to seller");
});

document.querySelector("#detailToggleSoldBtn").addEventListener("click", async () => {
  const book = state.books.find((item) => String(item.id) === state.activeBookId);
  if (!book) return;
  const alertBox = document.querySelector("#detailAlert");
  alertBox.hidden = true;

  const nextStatus = book.sold ? "available" : "sold";
  try {
    const updated = await updateBookStatus(book.id, nextStatus);
    const idx = state.books.findIndex((item) => String(item.id) === state.activeBookId);
    if (idx !== -1) state.books[idx] = updated;
    renderBookDetails(updated, state.savedIds.has(state.activeBookId));
    updateView();
    showToast(updated.sold ? "Marked as sold" : "Marked as available");
  } catch (error) {
    alertBox.textContent = error.message || "Could not update status.";
    alertBox.hidden = false;
  }
});

document.querySelector("#detailDeleteBtn").addEventListener("click", async () => {
  const book = state.books.find((item) => String(item.id) === state.activeBookId);
  if (!book) return;
  const alertBox = document.querySelector("#detailAlert");
  alertBox.hidden = true;

  try {
    await deleteBook(book.id);
    state.books = state.books.filter((item) => String(item.id) !== state.activeBookId);
    bookDetailDialog.close();
    updateView();
    showToast("Listing deleted");
  } catch (error) {
    alertBox.textContent = error.message || "Could not delete listing.";
    alertBox.hidden = false;
  }
});

// --- Hero Letter-by-Letter Animation ---
function initHeroHeadingAnimation() {
  const heading = document.querySelector("#heroHeading");
  if (!heading) return;

  const fullText = heading.textContent.replace(/\s+/g, " ").trim();
  heading.setAttribute("aria-label", fullText);

  let charIndex = 0;

  function splitTextToAnimatedNodes(text) {
    const fragment = document.createDocumentFragment();
    const tokens = text.split(/(\s+)/);

    for (const token of tokens) {
      if (!token) continue;
      if (/^\s+$/.test(token)) {
        fragment.append(document.createTextNode(" "));
        continue;
      }

      const wordSpan = document.createElement("span");
      wordSpan.className = "hero-word";
      wordSpan.setAttribute("aria-hidden", "true");

      for (const ch of token) {
        const charSpan = document.createElement("span");
        charSpan.className = "hero-char";
        charSpan.style.setProperty("--char-index", String(charIndex));
        charSpan.textContent = ch;
        wordSpan.append(charSpan);
        charIndex += 1;
      }

      fragment.append(wordSpan);
    }

    return fragment;
  }

  function transformNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const cleaned = node.textContent.replace(/\s+/g, " ");
      if (!cleaned.trim()) return document.createTextNode(cleaned.includes(" ") ? " " : "");
      return splitTextToAnimatedNodes(cleaned.trimStart());
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      if (node.tagName === "BR") {
        return document.createElement("br");
      }
      const clone = document.createElement(node.tagName.toLowerCase());
      for (const attr of node.attributes) {
        clone.setAttribute(attr.name, attr.value);
      }
      clone.setAttribute("aria-hidden", "true");
      for (const child of node.childNodes) {
        clone.append(transformNode(child));
      }
      return clone;
    }

    return document.createDocumentFragment();
  }

  const originalNodes = Array.from(heading.childNodes);
  const rebuilt = document.createDocumentFragment();
  for (const child of originalNodes) {
    rebuilt.append(transformNode(child));
  }

  heading.replaceChildren(rebuilt);
  heading.classList.add("hero-heading-animated");
}

// Boot
initHeroHeadingAnimation();
updateAuthButton(getAuthState().loggedIn);
loadAllBooks();
