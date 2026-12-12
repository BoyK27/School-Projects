import { createHeartIcon, createLogOutIcon } from "./icons.js";

function formatPrice(amount) {
  const num = Math.round(Number(amount) || 0);
  return `${num.toLocaleString("en-US")} FCFA`;
}

function sellerInitials(name) {
  const parts = String(name || "CS")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "CS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function createBookCoverElement(book) {
  const cover = document.createElement("div");
  cover.className = `book-cover cover-${book.color}`;

  const authorLast = document.createElement("span");
  const authorParts = String(book.author || "").trim().split(/\s+/);
  authorLast.textContent = authorParts[authorParts.length - 1] || book.author;

  const code = document.createElement("strong");
  code.textContent = book.initials;

  const subject = document.createElement("small");
  subject.textContent = book.course;

  cover.append(authorLast, code, subject);
  return cover;
}

export function createBookCard(book, isSaved) {
  const card = document.createElement("article");
  card.className = "book-card";

  const coverWrap = document.createElement("div");
  coverWrap.className = "cover-wrap";
  coverWrap.append(createBookCoverElement(book));

  if (book.sold) {
    const ribbon = document.createElement("span");
    ribbon.className = "sold-ribbon";
    ribbon.textContent = "Sold";
    coverWrap.append(ribbon);
  }

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = `save-button${isSaved ? " saved" : ""}`;
  saveBtn.dataset.saveId = String(book.id);
  saveBtn.setAttribute("aria-pressed", String(isSaved));
  saveBtn.setAttribute(
    "aria-label",
    isSaved ? `Remove ${book.title} from saved books` : `Add ${book.title} to saved books`
  );
  saveBtn.append(createHeartIcon());
  coverWrap.append(saveBtn);

  const info = document.createElement("div");
  info.className = "book-info";

  const badges = document.createElement("div");
  badges.className = "book-badges";
  const condition = document.createElement("span");
  condition.className = "condition";
  condition.textContent = book.condition;
  badges.append(condition);

  const heading = document.createElement("h3");
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "card-trigger";
  trigger.dataset.bookId = String(book.id);
  trigger.textContent = book.title;
  heading.append(trigger);

  const author = document.createElement("p");
  author.textContent = book.author;

  const bottom = document.createElement("div");
  bottom.className = "book-bottom";

  const priceWrap = document.createElement("div");
  const currentPrice = document.createElement("strong");
  currentPrice.textContent = formatPrice(book.price);
  const originalPrice = document.createElement("s");
  originalPrice.textContent = formatPrice(book.original);
  priceWrap.append(currentPrice, originalPrice);

  const avatar = document.createElement("span");
  avatar.className = "seller-avatar";
  avatar.title = `Listed by ${book.seller}`;
  avatar.textContent = sellerInitials(book.seller);

  bottom.append(priceWrap, avatar);
  info.append(badges, heading, author, bottom);
  card.append(coverWrap, info);

  return card;
}

export function renderCatalog({ books, savedIds, isLoading, loadError }) {
  const loadingEl = document.querySelector("#loadingState");
  const errorEl = document.querySelector("#errorState");
  const errorMsgEl = document.querySelector("#errorStateMessage");
  const gridEl = document.querySelector("#bookGrid");
  const emptyEl = document.querySelector("#emptyState");
  const countEl = document.querySelector("#resultCount");
  const savedCountEl = document.querySelector("#savedCount");

  savedCountEl.textContent = String(savedIds.size);

  if (isLoading) {
    loadingEl.hidden = false;
    errorEl.hidden = true;
    emptyEl.hidden = true;
    gridEl.replaceChildren();
    countEl.textContent = "Loading books...";
    return;
  }

  loadingEl.hidden = true;

  if (loadError) {
    errorEl.hidden = false;
    errorMsgEl.textContent = loadError;
    emptyEl.hidden = true;
    gridEl.replaceChildren();
    countEl.textContent = "0 books";
    return;
  }

  errorEl.hidden = true;
  countEl.textContent = `${books.length} ${books.length === 1 ? "book" : "books"}`;

  if (books.length === 0) {
    emptyEl.hidden = false;
    gridEl.replaceChildren();
    return;
  }

  emptyEl.hidden = true;
  const fragment = document.createDocumentFragment();
  for (const book of books) {
    fragment.append(createBookCard(book, savedIds.has(String(book.id))));
  }
  gridEl.replaceChildren(fragment);
}

export function renderBookDetails(book, isSaved) {
  const cover = document.querySelector("#detailCover");
  cover.className = `book-cover cover-${book.color}`;

  const authorParts = String(book.author || "").trim().split(/\s+/);
  document.querySelector("#detailCoverAuthor").textContent = authorParts[authorParts.length - 1] || book.author;
  document.querySelector("#detailCoverInitials").textContent = book.initials;
  document.querySelector("#detailCoverCourse").textContent = book.course;

  document.querySelector("#detailCondition").textContent = book.condition;
  const statusEl = document.querySelector("#detailStatus");
  statusEl.textContent = book.sold ? "Sold" : "Available";
  statusEl.classList.toggle("is-sold", book.sold);

  document.querySelector("#detailTitle").textContent = book.title;
  document.querySelector("#detailAuthor").textContent = `By ${book.author} · ${book.course}`;
  document.querySelector("#detailPrice").textContent = formatPrice(book.price);
  document.querySelector("#detailOriginal").textContent = formatPrice(book.original);

  const savingsPct = book.original > book.price
    ? Math.round(((book.original - book.price) / book.original) * 100)
    : 0;
  const savingsEl = document.querySelector("#detailSavings");
  savingsEl.textContent = savingsPct > 0 ? `${savingsPct}% off` : "Campus deal";

  document.querySelector("#detailSellerAvatar").textContent = sellerInitials(book.seller);
  document.querySelector("#detailSellerName").textContent = book.seller;

  const saveBtn = document.querySelector("#detailSaveBtn");
  saveBtn.textContent = isSaved ? "Saved" : "Save book";
  saveBtn.setAttribute("aria-pressed", String(isSaved));

  const toggleSoldBtn = document.querySelector("#detailToggleSoldBtn");
  toggleSoldBtn.textContent = book.sold ? "Mark available" : "Mark as sold";

  const messageForm = document.querySelector("#messageSellerForm");
  messageForm.hidden = true;
  messageForm.reset();

  const detailAlert = document.querySelector("#detailAlert");
  detailAlert.hidden = true;
  detailAlert.textContent = "";
}

export function updateAuthButton(loggedIn) {
  const btn = document.querySelector("#loginButton");
  btn.replaceChildren();
  if (loggedIn) {
    const icon = createLogOutIcon();
    const label = document.createElement("span");
    label.textContent = "Log out";
    btn.append(icon, label);
    btn.setAttribute("aria-label", "Log out");
  } else {
    btn.textContent = "Log in";
    btn.removeAttribute("aria-label");
  }
}

let toastTimer;
export function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.querySelector("span").textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);
}
