import mongoose from "mongoose";
import locationSchema from "./schemas/location.model.js";

const siteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  address: {
    type: String,
    required: true,
    trim: true,
  },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },

  sector: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Sector",
    required: true,
  },

  firstReportAt: Date,

  location: {
    type: locationSchema,
    required: true,
  },
});

const Site = mongoose.model("Site", siteSchema);
export default Site;
