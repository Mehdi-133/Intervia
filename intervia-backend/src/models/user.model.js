import mongoose from "mongoose";
import locationSchema from "./schemas/location.model.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"],
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["client", "technician"],
      default: "client",
      required: true,
    },
    availability: {
      type: Boolean,
      default: false,
    },
    location: {
      type: locationSchema,
      default: undefined,
    },
    positionUpdatedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);

export default User;
