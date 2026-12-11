import mongoose from "mongoose";

export const interventionStatuses = ["reported", "assigned", "in_progress", "completed"];

const historyEventSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: interventionStatuses,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { _id: false },
);

export default historyEventSchema;
