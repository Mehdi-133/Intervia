import User from "../models/user.model.js";

export async function findByEmail(email) {
  return User.findOne({ email }).select("+password");
}

export async function findById(id) {
  return await User.findById(id);
}
