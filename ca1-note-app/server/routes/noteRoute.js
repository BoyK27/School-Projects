import express from "express";
import jwt     from "jsonwebtoken";
import { getAllNotes, createNote, updateNote, deleteNote } from "../controllers/notes.js";

const router = express.Router();

// JWT guard middleware
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });
  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT);
    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

router.use(protect);

router.get("/",        getAllNotes);
router.post("/",       createNote);
router.put("/:id",    updateNote);
router.delete("/:id", deleteNote);

export default router;
