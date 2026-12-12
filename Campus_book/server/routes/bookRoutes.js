import express from "express";
import {
  createBook,
  deleteBook,
  getBookById,
  getBooks,
  searchBooks,
  updateBook,
  updateBookStatus
} from "../controllers/bookController.js";
import { verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/search", searchBooks);
router.get("/", getBooks);
router.get("/:id", getBookById);

router.post("/", verifyToken, createBook);
router.put("/:id", verifyToken, updateBook);
router.patch("/:id", verifyToken, updateBookStatus);
router.delete("/:id", verifyToken, deleteBook);

export default router;
