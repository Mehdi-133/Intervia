import mongoose from "mongoose";

const sectorSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    unique: true,
  },

  label: {
    type: String,
    required: true,
    trim: true,
  },

  active: {
    type: Boolean,
    default: true,
  },
});

const Sector = mongoose.model("Sector", sectorSchema);
export default Sector;
