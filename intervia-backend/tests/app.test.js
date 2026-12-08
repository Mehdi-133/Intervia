import request from "supertest";
import app from "../src/app.js";

describe("Application health", () => {
  test("GET /api/health returns 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "intervia-backend",
    });
  });

  test("GET /api/unknown returns 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      status: "error",
      message: "Route not found",
    });
  });
});
