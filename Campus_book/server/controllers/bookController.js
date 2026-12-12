import mongoose from "mongoose";
import Book from "../models/Book.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isOwnerOrAdmin(book, user) {
  if (!user) return false;
  if (user.role === "admin") return true;
  if (!book.sellerId) return false;
  return book.sellerId.toString() === user.id;
}

/**
 * List books with optional query filtering and paging.
 */
export async function getBooks(req, res) {
  const { search, q, subject, course, condition, status, maxPrice, minPrice, page, limit } = req.query;
  const filter = {};

  const queryText = (search || q || "").trim();
  if (queryText) {
    const pattern = new RegExp(escapeRegex(queryText), "i");
    filter.$or = [{ title: pattern }, { author: pattern }, { course: pattern }];
  }

  const selectedCourse = (course || subject || "").trim();
  if (selectedCourse && selectedCourse !== "All subjects") {
    filter.course = selectedCourse;
  }

  if (condition && condition !== "Any condition") {
    filter.condition = condition;
  }

  if (status === "available" || status === "sold") {
    filter.status = status;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && !Number.isNaN(Number(minPrice))) {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== "" && !Number.isNaN(Number(maxPrice))) {
      filter.price.$lte = Number(maxPrice);
    }
    if (Object.keys(filter.price).length === 0) {
      delete filter.price;
    }
  }

  let query = Book.find(filter).sort({ createdAt: -1, _id: 1 });

  if (page !== undefined || limit !== undefined) {
    const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const books = await query;

  return res.status(200).json({
    success: true,
    message: "Books fetched",
    data: books
  });
}

/**
 * Search books by title or query string (?title=...).
 */
export async function searchBooks(req, res) {
  const titleQuery = (req.query.title || req.query.q || "").trim();
  const filter = titleQuery ? { title: new RegExp(escapeRegex(titleQuery), "i") } : {};
  const books = await Book.find(filter).sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    message: "Search completed",
    data: books
  });
}

/**
 * Fetch a single book listing by MongoDB ObjectId.
 */
export async function getBookById(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid book ID format."
    });
  }

  const book = await Book.findById(id);
  if (!book) {
    return res.status(404).json({
      success: false,
      message: "Book not found."
    });
  }

  return res.status(200).json({
    success: true,
    message: "Book fetched",
    data: book
  });
}

/**
 * Create a new textbook listing for the authenticated student.
 */
export async function createBook(req, res) {
  const { title, author, course, subject, condition, price, original, status } = req.body || {};

  const created = await Book.create({
    title,
    author,
    course: course || subject || "General",
    condition: condition || "Good",
    price,
    original,
    status: status || "available",
    seller: req.user?.name || "Campus Student",
    sellerId: req.user?.id || null
  });

  return res.status(201).json({
    success: true,
    message: "Book created",
    data: created
  });
}

/**
 * Replace or update full book fields via PUT /api/books/:id.
 */
export async function updateBook(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid book ID format."
    });
  }

  const existing = await Book.findById(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Book not found."
    });
  }

  if (existing.sellerId && !isOwnerOrAdmin(existing, req.user)) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to edit this listing."
    });
  }

  const { title, author, course, subject, condition, price, original, status } = req.body || {};
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (author !== undefined) updates.author = author;
  if (course !== undefined || subject !== undefined) updates.course = course ?? subject;
  if (condition !== undefined) updates.condition = condition;
  if (price !== undefined) updates.price = price;
  if (original !== undefined) updates.original = original;
  if (status !== undefined) updates.status = status;

  const updated = await Book.findByIdAndUpdate(id, updates, {
    returnDocument: "after",
    runValidators: true
  });

  return res.status(200).json({
    success: true,
    message: "Book updated",
    data: updated
  });
}

/**
 * Update a book's status (available / sold) via PATCH /api/books/:id.
 */
export async function updateBookStatus(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid book ID format."
    });
  }

  const { status } = req.body || {};
  if (status === undefined) {
    return res.status(400).json({
      success: false,
      message: "Status field is required."
    });
  }

  const existing = await Book.findById(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Book not found."
    });
  }

  if (existing.sellerId && !isOwnerOrAdmin(existing, req.user)) {
    return res.status(403).json({
      success: false,
      message: "You do not have permission to update this listing."
    });
  }

  const updated = await Book.findByIdAndUpdate(
    id,
    { status },
    { returnDocument: "after", runValidators: true }
  );

  return res.status(200).json({
    success: true,
    message: "Book status updated",
    data: updated
  });
}

/**
 * Delete a listing (allowed for the listing owner or an admin).
 */
export async function deleteBook(req, res) {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid book ID format."
    });
  }

  const existing = await Book.findById(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Book not found."
    });
  }

  if (!isOwnerOrAdmin(existing, req.user)) {
    return res.status(403).json({
      success: false,
      message: "Forbidden: only the listing owner or an admin can delete this book."
    });
  }

  await Book.findByIdAndDelete(id);

  return res.status(200).json({
    success: true,
    message: "Book deleted",
    data: { id }
  });
}
