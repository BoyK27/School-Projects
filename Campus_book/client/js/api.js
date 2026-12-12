const COVER_COLORS = ["navy", "ochre", "green", "coral", "purple", "blue"];

const SEED_BOOKS = [
  {
    id: 1,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    course: "Computer Science",
    condition: "Like new",
    price: 12000,
    original: 25000,
    color: "navy",
    initials: "CLRS",
    seller: "Maya L.",
    status: "available",
    sold: false,
  },
  {
    id: 2,
    title: "Principles of Economics",
    author: "N. Gregory Mankiw",
    course: "Economics",
    condition: "Good",
    price: 8500,
    original: 22000,
    color: "ochre",
    initials: "ECON",
    seller: "Theo R.",
    status: "available",
    sold: false,
  },
  {
    id: 3,
    title: "Campbell Biology",
    author: "Lisa A. Urry",
    course: "Biology",
    condition: "Like new",
    price: 15000,
    original: 32000,
    color: "green",
    initials: "BIO",
    seller: "Nia S.",
    status: "available",
    sold: false,
  },
  {
    id: 4,
    title: "Organic Chemistry",
    author: "David R. Klein",
    course: "Chemistry",
    condition: "Fair",
    price: 7000,
    original: 26000,
    color: "coral",
    initials: "ORG",
    seller: "Jamie K.",
    status: "available",
    sold: false,
  },
  {
    id: 5,
    title: "Psychology",
    author: "David G. Myers",
    course: "Psychology",
    condition: "Good",
    price: 9500,
    original: 24000,
    color: "purple",
    initials: "PSY",
    seller: "Alex B.",
    status: "available",
    sold: false,
  },
  {
    id: 6,
    title: "Calculus: Early Transcendentals",
    author: "James Stewart",
    course: "Mathematics",
    condition: "Good",
    price: 11000,
    original: 28000,
    color: "blue",
    initials: "CALC",
    seller: "Sam P.",
    status: "available",
    sold: false,
  },
];

// Kept strictly in JavaScript memory rather than hardcoded or persisted insecurely.
let authToken = null;
let currentUser = null;
let demoMode = false;
let demoBooks = SEED_BOOKS.map((book) => ({ ...book }));

function getApiBase() {
  if (
    typeof window !== "undefined" &&
    typeof window.CAMPUSBOOKS_API_BASE === "string"
  ) {
    return window.CAMPUSBOOKS_API_BASE.replace(/\/$/, "");
  }
  return "";
}

function deriveInitials(title) {
  const words = String(title || "BK")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 4).toUpperCase();
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function hashColor(seed) {
  const text = String(seed || "");
  let sum = 0;
  for (let i = 0; i < text.length; i += 1) {
    sum += text.charCodeAt(i);
  }
  return COVER_COLORS[sum % COVER_COLORS.length];
}

export function normalizeBook(raw) {
  const id = raw._id ?? raw.id ?? Date.now();
  const price = Number(raw.price) || 0;
  const status =
    raw.status === "sold" || raw.sold === true ? "sold" : "available";
  const sellerName =
    typeof raw.seller === "string"
      ? raw.seller
      : raw.seller?.name || raw.sellerName || "Campus Student";

  return {
    id,
    title: String(raw.title || "Untitled Textbook"),
    author: String(raw.author || "Unknown Author"),
    course: String(raw.course || raw.subject || "General"),
    condition: String(raw.condition || "Good"),
    price,
    original:
      Number(raw.original) || Math.max(price + 500, Math.round(price * 1.8)),
    color: COVER_COLORS.includes(raw.color)
      ? raw.color
      : hashColor(raw.title || id),
    initials: String(raw.initials || deriveInitials(raw.title)),
    seller: sellerName,
    sellerId: raw.seller?._id || raw.sellerId || null,
    status,
    sold: status === "sold",
  };
}

function unwrapPayload(json) {
  if (json && typeof json === "object" && "data" in json) {
    return json.data;
  }
  return json;
}

async function parseErrorMessage(response, fallback) {
  try {
    const body = await response.json();
    if (body && typeof body.message === "string" && body.message.trim()) {
      return body.message;
    }
  } catch {
    // Non-JSON response body
  }
  return fallback;
}

export function isDemoMode() {
  return demoMode;
}

export function getAuthState() {
  return {
    loggedIn: Boolean(authToken || (demoMode && currentUser)),
    user: currentUser,
  };
}

export function logoutUser() {
  authToken = null;
  currentUser = null;
}

export async function fetchBooks() {
  const url = `${getApiBase()}/api/books`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      // Static dev servers (Live Server / python http.server) return 404/405/501 when Express is not mounted yet.
      if (
        response.status === 404 ||
        response.status === 405 ||
        response.status === 501
      ) {
        demoMode = true;
        return demoBooks.map((book) => ({ ...book }));
      }
      const message = await parseErrorMessage(
        response,
        `Failed to load books (${response.status})`,
      );
      throw new Error(message);
    }

    const json = await response.json();
    const payload = unwrapPayload(json);
    const list = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.books)
        ? payload.books
        : [];
    demoMode = false;
    return list.map(normalizeBook);
  } catch (error) {
    // Network errors (backend offline) or HTML fallback pages trigger local demo mode cleanly.
    if (error instanceof TypeError || error instanceof SyntaxError) {
      demoMode = true;
      return demoBooks.map((book) => ({ ...book }));
    }
    throw error;
  }
}

export async function loginUser({ email, password }) {
  if (demoMode) {
    const displayName = email.split("@")[0].replace(/[._-]+/g, " ");
    currentUser = {
      name: displayName || "Campus Student",
      email,
      role: "user",
    };
    return { user: currentUser, demo: true };
  }

  const response = await fetch(`${getApiBase()}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      "Invalid email or password.",
    );
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  const json = await response.json();
  const payload = unwrapPayload(json);
  authToken = payload?.token || json?.token || null;
  currentUser = payload?.user ||
    json?.user || { email, name: email.split("@")[0], role: "user" };
  return { user: currentUser, demo: false };
}

export async function registerUser({ name, email, password }) {
  if (demoMode) {
    currentUser = { name, email, role: "user" };
    return { user: currentUser, demo: true };
  }

  const response = await fetch(`${getApiBase()}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  if (!response.ok) {
    const fallback =
      response.status === 409
        ? "An account with this email already exists."
        : "Could not create account. Please check your details.";
    const message = await parseErrorMessage(response, fallback);
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  const json = await response.json();
  const payload = unwrapPayload(json);
  if (payload?.token || json?.token) {
    authToken = payload?.token || json?.token;
  } else {
    return loginUser({ email, password });
  }
  currentUser = payload?.user || json?.user || { name, email, role: "user" };
  return { user: currentUser, demo: false };
}

export async function createBook(bookInput) {
  if (demoMode) {
    const created = normalizeBook({
      id: Date.now(),
      title: bookInput.title,
      author: bookInput.author,
      course: bookInput.course,
      condition: bookInput.condition,
      price: Number(bookInput.price),
      seller: currentUser?.name || "You",
      status: "available",
    });
    demoBooks.unshift(created);
    return created;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${getApiBase()}/api/books`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      title: bookInput.title,
      author: bookInput.author,
      course: bookInput.course,
      condition: bookInput.condition,
      price: Number(bookInput.price),
      status: "available",
    }),
  });

  if (response.status === 401) {
    const err = new Error("Please log in first");
    err.status = 401;
    throw err;
  }

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      `Could not publish listing (${response.status}).`,
    );
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  const json = await response.json();
  return normalizeBook(unwrapPayload(json));
}

export async function updateBookStatus(id, status) {
  if (demoMode) {
    const target = demoBooks.find((book) => String(book.id) === String(id));
    if (!target) throw new Error("Book not found");
    target.status = status;
    target.sold = status === "sold";
    return { ...target };
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(
    `${getApiBase()}/api/books/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status }),
    },
  );

  if (response.status === 401) {
    const err = new Error("Please log in first");
    err.status = 401;
    throw err;
  }

  if (response.status === 403) {
    const err = new Error("You don't have permission to update this listing.");
    err.status = 403;
    throw err;
  }

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      "Could not update book status.",
    );
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  const json = await response.json();
  return normalizeBook(unwrapPayload(json));
}

export async function deleteBook(id) {
  if (demoMode) {
    demoBooks = demoBooks.filter((book) => String(book.id) !== String(id));
    return true;
  }

  const headers = { Accept: "application/json" };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(
    `${getApiBase()}/api/books/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
      headers,
    },
  );

  if (response.status === 401) {
    const err = new Error("Please log in first");
    err.status = 401;
    throw err;
  }

  if (response.status === 403) {
    const err = new Error("Only admins or listing owners can delete listings.");
    err.status = 403;
    throw err;
  }

  if (!response.ok) {
    const message = await parseErrorMessage(
      response,
      "Could not delete listing.",
    );
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return true;
}
