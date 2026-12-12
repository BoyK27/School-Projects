import { createIcons, Search, Heart, Plus, ArrowRight, BookOpen, X, SlidersHorizontal, LogOut, Check } from "lucide";
import "./styles.css";

const books = [
  { id: 1, title: "Introduction to Algorithms", author: "Thomas H. Cormen", course: "Computer Science", condition: "Like new", price: 42, original: 89, color: "navy", initials: "CLRS", seller: "Maya L.", sold: false },
  { id: 2, title: "Principles of Economics", author: "N. Gregory Mankiw", course: "Economics", condition: "Good", price: 28, original: 74, color: "ochre", initials: "ECON", seller: "Theo R.", sold: false },
  { id: 3, title: "Campbell Biology", author: "Lisa A. Urry", course: "Biology", condition: "Like new", price: 55, original: 110, color: "green", initials: "BIO", seller: "Nia S.", sold: false },
  { id: 4, title: "Organic Chemistry", author: "David R. Klein", course: "Chemistry", condition: "Fair", price: 24, original: 92, color: "coral", initials: "ORG", seller: "Jamie K.", sold: false },
  { id: 5, title: "Psychology", author: "David G. Myers", course: "Psychology", condition: "Good", price: 32, original: 81, color: "purple", initials: "PSY", seller: "Alex B.", sold: false },
  { id: 6, title: "Calculus: Early Transcendentals", author: "James Stewart", course: "Mathematics", condition: "Good", price: 38, original: 97, color: "blue", initials: "CALC", seller: "Sam P.", sold: false }
];

const state = {
  books: [...books],
  query: "",
  course: "All subjects",
  condition: "Any condition",
  saved: new Set([3]),
  loggedIn: false
};

const app = document.querySelector("#app");

app.innerHTML = `
  <header class="site-header">
    <a class="brand" href="#" aria-label="CampusBooks home">
      <span class="brand-mark"><i data-lucide="book-open"></i></span>
      <span>Campus<span>Books</span></span>
    </a>
    <nav aria-label="Main navigation">
      <a href="#browse">Browse books</a>
      <a href="#how-it-works">How it works</a>
    </nav>
    <div class="header-actions">
      <button class="button ghost" id="loginButton">Log in</button>
      <button class="button primary compact" id="sellButton"><i data-lucide="plus"></i> Sell a book</button>
    </div>
  </header>

  <main>
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Made for students, by students</p>
        <h1>Books for your<br><em>next chapter.</em></h1>
        <p class="hero-text">Buy and sell second-hand textbooks on campus. Save money, reduce waste, and help another student get ahead.</p>
        <div class="hero-search">
          <i data-lucide="search"></i>
          <input id="heroSearch" type="search" placeholder="Search by title, author, or subject" aria-label="Search books" />
          <button class="button primary" id="heroSearchButton">Search books</button>
        </div>
        <div class="hero-proof">
          <span class="avatars"><b>MA</b><b>TK</b><b>NS</b></span>
          <span><strong>1,200+ students</strong><small>already trading on campus</small></span>
        </div>
      </div>
      <div class="hero-art" aria-label="A stack of colorful textbooks">
        <div class="sun-shape"></div>
        <div class="spark spark-one">✦</div>
        <div class="spark spark-two">✦</div>
        <div class="book-stack">
          <div class="stack-book stack-green"><span>Principles of</span><strong>Economics</strong><small>9TH EDITION</small></div>
          <div class="stack-book stack-coral"><span>Campbell</span><strong>BIOLOGY</strong><small>12TH EDITION</small></div>
          <div class="stack-book stack-blue"><span>Introduction to</span><strong>ALGORITHMS</strong><small>FOURTH EDITION</small></div>
        </div>
        <div class="price-note"><span>Save up to</span><strong>60%</strong><small>off campus store prices</small></div>
      </div>
    </section>

    <section class="browse-section" id="browse">
      <div class="section-heading">
        <div>
          <p class="eyebrow">Fresh on the shelf</p>
          <h2>Recently listed books</h2>
        </div>
        <p>Discover textbooks listed by students near you. Meet on campus and skip the shipping.</p>
      </div>

      <div class="filter-bar">
        <label class="inline-search">
          <i data-lucide="search"></i>
          <input id="listSearch" type="search" placeholder="Search listings" aria-label="Search listings" />
        </label>
        <label>
          <span class="sr-only">Subject</span>
          <select id="subjectFilter">
            <option>All subjects</option>
            <option>Biology</option>
            <option>Chemistry</option>
            <option>Computer Science</option>
            <option>Economics</option>
            <option>Mathematics</option>
            <option>Psychology</option>
          </select>
        </label>
        <label>
          <span class="sr-only">Condition</span>
          <select id="conditionFilter">
            <option>Any condition</option>
            <option>Like new</option>
            <option>Good</option>
            <option>Fair</option>
          </select>
        </label>
        <button class="filter-icon" aria-label="More filters"><i data-lucide="sliders-horizontal"></i></button>
      </div>

      <div class="results-meta"><span id="resultCount">6 books</span><button id="savedFilter"><i data-lucide="heart"></i> Saved <b id="savedCount">1</b></button></div>
      <div class="book-grid" id="bookGrid"></div>
      <div class="empty-state" id="emptyState" hidden>
        <span><i data-lucide="book-open"></i></span>
        <h3>No books found</h3>
        <p>Try changing your search or filters.</p>
        <button class="button secondary" id="clearFilters">Clear filters</button>
      </div>
    </section>

    <section class="how-section" id="how-it-works">
      <div class="how-copy">
        <p class="eyebrow">Simple and local</p>
        <h2>From their shelf<br>to yours.</h2>
        <p>CampusBooks makes trading textbooks simple, safe, and affordable.</p>
      </div>
      <div class="steps">
        <article><span>01</span><div><h3>Find your book</h3><p>Search by title, author, or subject and compare student prices.</p></div></article>
        <article><span>02</span><div><h3>Message the seller</h3><p>Choose a convenient public meeting place right on campus.</p></div></article>
        <article><span>03</span><div><h3>Meet and trade</h3><p>Check the book, make the exchange, and start studying.</p></div></article>
      </div>
    </section>

    <section class="sell-banner">
      <div>
        <p class="eyebrow">Clear your shelf</p>
        <h2>Finished with a textbook?</h2>
        <p>Turn last semester's books into this semester's coffee money.</p>
      </div>
      <button class="button light" id="bannerSellButton">List your book <i data-lucide="arrow-right"></i></button>
    </section>
  </main>

  <footer>
    <a class="brand footer-brand" href="#"><span class="brand-mark"><i data-lucide="book-open"></i></span><span>Campus<span>Books</span></span></a>
    <p>A student marketplace for better access to education.</p>
    <span>© 2025 CampusBooks</span>
  </footer>

  <div class="modal-backdrop" id="modalBackdrop" hidden>
    <section class="modal" id="loginModal" role="dialog" aria-modal="true" aria-labelledby="loginTitle" hidden>
      <button class="modal-close" aria-label="Close"><i data-lucide="x"></i></button>
      <p class="eyebrow">Welcome back</p>
      <h2 id="loginTitle">Log in to CampusBooks</h2>
      <p>Save books, contact sellers, and manage your listings.</p>
      <form id="loginForm">
        <label>Email address<input type="email" placeholder="you@university.edu" required /></label>
        <label>Password<input type="password" placeholder="Enter your password" minlength="6" required /></label>
        <button class="button primary full" type="submit">Log in</button>
      </form>
      <small>Demo interface — any valid email and password will work.</small>
    </section>

    <section class="modal wide" id="sellModal" role="dialog" aria-modal="true" aria-labelledby="sellTitle" hidden>
      <button class="modal-close" aria-label="Close"><i data-lucide="x"></i></button>
      <p class="eyebrow">New listing</p>
      <h2 id="sellTitle">List a textbook</h2>
      <p>Add a few details to help another student find your book.</p>
      <form id="sellForm" class="sell-form">
        <label class="span-two">Book title<input name="title" placeholder="e.g. Introduction to Algorithms" required /></label>
        <label>Author<input name="author" placeholder="Author's name" required /></label>
        <label>Subject<select name="course"><option>Computer Science</option><option>Biology</option><option>Chemistry</option><option>Economics</option><option>Mathematics</option><option>Psychology</option></select></label>
        <label>Condition<select name="condition"><option>Like new</option><option>Good</option><option>Fair</option></select></label>
        <label>Price ($)<input name="price" type="number" min="1" max="500" placeholder="35" required /></label>
        <button class="button primary full span-two" type="submit">Publish listing</button>
      </form>
    </section>
  </div>

  <div class="toast" id="toast" role="status"><i data-lucide="check"></i><span></span></div>
`;

function renderBooks(savedOnly = false) {
  const query = state.query.trim().toLowerCase();
  const filtered = state.books.filter((book) => {
    const matchesQuery = `${book.title} ${book.author} ${book.course}`.toLowerCase().includes(query);
    const matchesCourse = state.course === "All subjects" || book.course === state.course;
    const matchesCondition = state.condition === "Any condition" || book.condition === state.condition;
    return matchesQuery && matchesCourse && matchesCondition && (!savedOnly || state.saved.has(book.id));
  });

  document.querySelector("#resultCount").textContent = `${filtered.length} ${filtered.length === 1 ? "book" : "books"}`;
  document.querySelector("#savedCount").textContent = state.saved.size;
  document.querySelector("#emptyState").hidden = filtered.length > 0;
  document.querySelector("#bookGrid").innerHTML = filtered.map((book) => `
    <article class="book-card">
      <div class="cover-wrap">
        <div class="book-cover cover-${book.color}">
          <span>${book.author.split(" ").slice(-1)}</span>
          <strong>${book.initials}</strong>
          <small>${book.course}</small>
        </div>
        <button class="save-button ${state.saved.has(book.id) ? "saved" : ""}" data-save="${book.id}" aria-label="${state.saved.has(book.id) ? "Remove from" : "Add to"} saved books">
          <i data-lucide="heart"></i>
        </button>
      </div>
      <div class="book-info">
        <span class="condition">${book.condition}</span>
        <h3>${book.title}</h3>
        <p>${book.author}</p>
        <div class="book-bottom">
          <div><strong>$${book.price}</strong><s>$${book.original}</s></div>
          <span class="seller-avatar">${book.seller.split(" ").map((part) => part[0]).join("")}</span>
        </div>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-save]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = Number(button.dataset.save);
      if (state.saved.has(id)) {
        state.saved.delete(id);
        showToast("Removed from saved books");
      } else {
        state.saved.add(id);
        showToast("Book saved for later");
      }
      renderBooks(savedOnly);
    });
  });
  createIcons({ icons: { Heart } });
}

function openModal(id) {
  document.querySelector("#modalBackdrop").hidden = false;
  document.querySelectorAll(".modal").forEach((modal) => { modal.hidden = modal.id !== id; });
  document.body.classList.add("modal-open");
  setTimeout(() => document.querySelector(`#${id} input`)?.focus(), 50);
}

function closeModal() {
  document.querySelector("#modalBackdrop").hidden = true;
  document.querySelectorAll(".modal").forEach((modal) => { modal.hidden = true; });
  document.body.classList.remove("modal-open");
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.querySelector("span").textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function syncSearch(value) {
  state.query = value;
  document.querySelector("#heroSearch").value = value;
  document.querySelector("#listSearch").value = value;
  renderBooks();
}

document.querySelector("#heroSearchButton").addEventListener("click", () => {
  syncSearch(document.querySelector("#heroSearch").value);
  document.querySelector("#browse").scrollIntoView({ behavior: "smooth" });
});
document.querySelector("#heroSearch").addEventListener("keydown", (event) => {
  if (event.key === "Enter") document.querySelector("#heroSearchButton").click();
});
document.querySelector("#listSearch").addEventListener("input", (event) => syncSearch(event.target.value));
document.querySelector("#subjectFilter").addEventListener("change", (event) => { state.course = event.target.value; renderBooks(); });
document.querySelector("#conditionFilter").addEventListener("change", (event) => { state.condition = event.target.value; renderBooks(); });

let savedOnly = false;
document.querySelector("#savedFilter").addEventListener("click", (event) => {
  savedOnly = !savedOnly;
  event.currentTarget.classList.toggle("active", savedOnly);
  renderBooks(savedOnly);
});

document.querySelector("#clearFilters").addEventListener("click", () => {
  state.query = "";
  state.course = "All subjects";
  state.condition = "Any condition";
  savedOnly = false;
  document.querySelector("#heroSearch").value = "";
  document.querySelector("#listSearch").value = "";
  document.querySelector("#subjectFilter").value = state.course;
  document.querySelector("#conditionFilter").value = state.condition;
  document.querySelector("#savedFilter").classList.remove("active");
  renderBooks();
});

document.querySelector("#loginButton").addEventListener("click", (event) => {
  if (state.loggedIn) {
    state.loggedIn = false;
    event.currentTarget.innerHTML = "Log in";
    showToast("You have been logged out");
  } else {
    openModal("loginModal");
  }
});
["#sellButton", "#bannerSellButton"].forEach((selector) => document.querySelector(selector).addEventListener("click", () => openModal("sellModal")));
document.querySelectorAll(".modal-close").forEach((button) => button.addEventListener("click", closeModal));
document.querySelector("#modalBackdrop").addEventListener("click", (event) => { if (event.target.id === "modalBackdrop") closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });

document.querySelector("#loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.loggedIn = true;
  document.querySelector("#loginButton").innerHTML = '<i data-lucide="log-out"></i> Log out';
  closeModal();
  showToast("Welcome back to CampusBooks");
  createIcons({ icons: { LogOut } });
});

document.querySelector("#sellForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const title = data.get("title");
  const course = data.get("course");
  state.books.unshift({
    id: Date.now(),
    title,
    author: data.get("author"),
    course,
    condition: data.get("condition"),
    price: Number(data.get("price")),
    original: Math.round(Number(data.get("price")) * 1.8),
    color: "navy",
    initials: title.split(" ").slice(0, 2).map((word) => word[0]).join("").toUpperCase(),
    seller: "You",
    sold: false
  });
  event.currentTarget.reset();
  closeModal();
  renderBooks();
  document.querySelector("#browse").scrollIntoView({ behavior: "smooth" });
  showToast("Your book is now listed");
});

renderBooks();
createIcons({ icons: { Search, Heart, Plus, ArrowRight, BookOpen, X, SlidersHorizontal, Check } });
