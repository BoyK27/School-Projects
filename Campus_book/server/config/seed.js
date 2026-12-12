import Book from "../models/Book.js";

export const DEFAULT_BOOKS = [
  {
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    course: "Computer Science",
    condition: "Like new",
    price: 12000,
    original: 25000,
    color: "navy",
    initials: "CLRS",
    seller: "Maya L.",
    status: "available"
  },
  {
    title: "Principles of Economics",
    author: "N. Gregory Mankiw",
    course: "Economics",
    condition: "Good",
    price: 8500,
    original: 22000,
    color: "ochre",
    initials: "ECON",
    seller: "Theo R.",
    status: "available"
  },
  {
    title: "Campbell Biology",
    author: "Lisa A. Urry",
    course: "Biology",
    condition: "Like new",
    price: 15000,
    original: 32000,
    color: "green",
    initials: "BIO",
    seller: "Nia S.",
    status: "available"
  },
  {
    title: "Organic Chemistry",
    author: "David R. Klein",
    course: "Chemistry",
    condition: "Fair",
    price: 7000,
    original: 26000,
    color: "coral",
    initials: "ORG",
    seller: "Jamie K.",
    status: "available"
  },
  {
    title: "Psychology",
    author: "David G. Myers",
    course: "Psychology",
    condition: "Good",
    price: 9500,
    original: 24000,
    color: "purple",
    initials: "PSY",
    seller: "Alex B.",
    status: "available"
  },
  {
    title: "Calculus: Early Transcendentals",
    author: "James Stewart",
    course: "Mathematics",
    condition: "Good",
    price: 11000,
    original: 28000,
    color: "blue",
    initials: "CALC",
    seller: "Sam P.",
    status: "available"
  }
];

/**
 * Populate initial CampusBooks listings when the collection is empty.
 */
export async function seedBooksIfEmpty() {
  const count = await Book.countDocuments();
  if (count === 0) {
    await Book.insertMany(DEFAULT_BOOKS);
    console.log(`Seeded ${DEFAULT_BOOKS.length} initial CampusBooks listings`);
  }
}
