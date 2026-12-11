import User from "../models/user.model.js";

export async function findByEmail(email) {
  return User.findOne({ email }).select("+password");
}

export async function findById(id) {
  return await User.findById(id);
}

export function updateTechnicianPosition(id, location) {
  return User.findOneAndUpdate(
    { _id: id, role: "technician" },
    { $set: { location, positionUpdatedAt: new Date() } },
    { returnDocument: "after", runValidators: true },
  ).select("location positionUpdatedAt -_id");
}

export function findTechnicianPosition(id) {
  return User.findOne({ _id: id, role: "technician" })
    .select("location positionUpdatedAt -_id");
}
