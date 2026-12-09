import mongoose from "mongoose";
const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Point"],
      required: true,
    },

    coordinates: {
      type: [Number],
      validate(value) {
        return (
          Array.isArray(value) &&
          value.length === 2 &&
          value.every(Number.isFinite) &&
          value[0] >= -180 &&
          value[0] <= 180 &&
          value[1] >= -90 &&
          value[1] <= 90
        );
      },
      message: "coordinates must be valid",
    },
  },
  { _id: false },
);

export default locationSchema;
