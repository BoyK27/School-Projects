import mongoose from "mongoose";

const COVER_COLORS = ["navy", "ochre", "green", "coral", "purple", "blue"];
const CONDITIONS = ["Like new", "Good", "Fair"];
const STATUSES = ["available", "sold"];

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

function pickColor(title) {
  const str = String(title || "");
  let sum = 0;
  for (let i = 0; i < str.length; i += 1) {
    sum += str.charCodeAt(i);
  }
  return COVER_COLORS[sum % COVER_COLORS.length];
}

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Book title is required."],
      trim: true,
      minlength: [2, "Book title must be at least 2 characters."],
      maxlength: [140, "Book title cannot exceed 140 characters."]
    },
    author: {
      type: String,
      required: [true, "Author is required."],
      trim: true,
      minlength: [2, "Author must be at least 2 characters."],
      maxlength: [100, "Author cannot exceed 100 characters."]
    },
    course: {
      type: String,
      trim: true,
      default: "General",
      maxlength: [80, "Subject cannot exceed 80 characters."]
    },
    condition: {
      type: String,
      enum: {
        values: CONDITIONS,
        message: "Condition must be Like new, Good, or Fair."
      },
      default: "Good"
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      min: [0, "Price cannot be negative."],
      max: [500000, "Price is too large."]
    },
    original: {
      type: Number,
      min: [0, "Original price cannot be negative."]
    },
    color: {
      type: String,
      enum: COVER_COLORS
    },
    initials: {
      type: String,
      trim: true,
      maxlength: 10
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: "Status must be either available or sold."
      },
      default: "available"
    },
    seller: {
      type: String,
      trim: true,
      default: "Campus Student",
      maxlength: 80
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.sold = ret.status === "sold";
        delete ret.__v;
        return ret;
      }
    }
  }
);

bookSchema.pre("save", function applyVisualDefaults() {
  if (this.original === undefined || this.original === null) {
    this.original = Math.max(this.price + 500, Math.round(this.price * 1.8));
  }
  if (!this.color) {
    this.color = pickColor(this.title);
  }
  if (!this.initials) {
    this.initials = deriveInitials(this.title);
  }
});

export default mongoose.model("Book", bookSchema);
