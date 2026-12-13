import mongoose from "mongoose";
import interventionNoteSchema from "./schemas/intervention-note.model.js";
import locationSchema from "./schemas/location.model.js";
import historyEventSchema, { interventionStatuses } from "./schemas/intervention-history.model.js";

export const activeMissionStatuses = ["assigned", "in_progress"];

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
    completedAt: Date,
    notes: { type: [interventionNoteSchema], default: [] },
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

interventionSchema.index({ client: 1, createdAt: -1 });
interventionSchema.index({ location: "2dsphere" });

interventionSchema.index({ technician: 1 }, {
  name: "one_active_mission_per_technician",
  unique: true,
  partialFilterExpression: {
    technician: { $type: "objectId" },
    status: { $in: activeMissionStatuses },
  },
});

const Intervention = mongoose.model("Intervention", interventionSchema);

export default Intervention;
