import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import { env } from "../src/config/env.js";
import { authenticate } from "../src/middlewares/auth.middleware.js";
import { authorizeRoles } from "../src/middlewares/role.middleware.js";
import { errorHandler } from "../src/middlewares/error.middleware.js";

const password = "InterviaTest123!";
let user;
let technician;

beforeAll(async () => {
  if (
    !env.mongoTestUri ||
    new URL(env.mongoTestUri).pathname !== "/intervia_test"
  ) {
    throw new Error("MONGODB_TEST_URI must point to intervia_test");
  }

  await mongoose.connect(env.mongoTestUri, { serverSelectionTimeoutMS: 5000 });

  user = await User.create({
    name: "Test Client",
    email: `auth-${randomUUID()}@intervia.test`,
    password: await bcrypt.hash(password, 10),
    role: "client",
  });

  technician = await User.create({
    name: "Test Technician",
    email: `auth-${randomUUID()}@intervia.test`,
    password: user.password,
    role: "technician",
  });
}, 10000);

afterAll(async () => {
  try {
    if (user) {
      await User.deleteOne({ _id: user._id });
    }
    if (technician) {
      await User.deleteOne({ _id: technician._id });
    }
  } finally {
    await mongoose.disconnect();
  }
});

describe("Authentication", () => {
  test("Valid login returns a token and safe user information", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password,
    });

    expect(response.status).toBe(200);
    const decoded = jwt.verify(response.body.token, env.jwtSecret, {
      algorithms: ["HS256"],
    });
    expect(decoded.sub).toBe(user.id);
    expect(decoded.exp).toBeGreaterThan(decoded.iat);
    expect(response.body.user).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
      role: "client",
    });
    expect(response.body.user).not.toHaveProperty("password");
  });

  test("Wrong password returns 401", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: user.email,
      password: "WrongPassword123!",
    });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("invalid email or password");
    expect(response.body).not.toHaveProperty("token");
  });

  test("A valid token gives access to my profile", async () => {
    const token = jwt.sign({}, env.jwtSecret, {
      subject: user.id,
      expiresIn: "1h",
      algorithm: "HS256",
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({ id: user.id, role: "client" });
    expect(response.body.user).not.toHaveProperty("password");
  });

  test("A missing token returns 401", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body.status).toBe("error");
    expect(response.body).not.toHaveProperty("user");
  });

  test("An expired token requires a new login", async () => {
    const token = jwt.sign({}, env.jwtSecret, {
      subject: user.id,
      expiresIn: -1,
      algorithm: "HS256",
    });

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty("user");
  });

  test("Each role can access its own space but not the other role's space", async () => {
    // Test-only routes exercise the real middleware without adding dummy API endpoints.
    const roleApp = express();
    roleApp.get("/client", authenticate, authorizeRoles("client"), (req, res) => {
      res.json({ user: req.user });
    });
    roleApp.get("/technician", authenticate, authorizeRoles("technician"), (req, res) => {
      res.json({ user: req.user });
    });
    roleApp.use(errorHandler);

    for (const [account, allowedPath, forbiddenPath] of [
      [user, "/client", "/technician"],
      [technician, "/technician", "/client"],
    ]) {
      const login = await request(app).post("/api/auth/login").send({
        email: account.email,
        password,
      });
      expect(login.status).toBe(200);

      const allowed = await request(roleApp)
        .get(allowedPath)
        .set("Authorization", `Bearer ${login.body.token}`);
      expect(allowed.status).toBe(200);
      expect(allowed.body.user.role).toBe(account.role);

      const forbidden = await request(roleApp)
        .get(forbiddenPath)
        .set("Authorization", `Bearer ${login.body.token}`);
      expect(forbidden.status).toBe(403);
      expect(forbidden.body.message).toBe("Access forbidden");
    }
  });
});
