import mongoose from "mongoose";
import locationSchema from "./schemas/location.model.js";
import historyEventSchema, { interventionStatuses } from "./schemas/intervention-history.model.js";

const interventionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    sector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sector",
      required: true,
    },
    location: {
      type: locationSchema,
      required: true,
    },
    status: {
      type: String,
      enum: interventionStatuses,
      default: "reported",
      required: true,
    },
    history: {
      type: [historyEventSchema],
      required: true,
      validate: {
        validator: (events) => events.length > 0,
        message: "Intervention history must contain an event",
      },
    },
  },
  { timestamps: true },
);

interventionSchema.index({ location: "2dsphere" });

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
