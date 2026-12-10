import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import Sector from "../src/models/sector.model.js";
import Site from "../src/models/site.model.js";
import User from "../src/models/user.model.js";

const fixture = randomUUID();
const [clientA, clientB, technician, activeSector, inactiveSector, siteA, siteB] =
  Array.from({ length: 7 }, () => new mongoose.Types.ObjectId());

function asUser(id, path) {
  const token = jwt.sign({}, env.jwtSecret, {
    subject: id.toString(),
    expiresIn: "1m",
    algorithm: "HS256",
  });
  return request(app).get(path).set("Authorization", `Bearer ${token}`);
}

beforeAll(async () => {
  if (!env.mongoTestUri || new URL(env.mongoTestUri).pathname !== "/intervia_test") {
    throw new Error("MONGODB_TEST_URI must point to intervia_test");
  }

  await mongoose.connect(env.mongoTestUri, { serverSelectionTimeoutMS: 5000 });
  await User.create([
    { _id: clientA, name: "Client A", email: `catalog-a-${fixture}@intervia.test`, password: "unused-by-jwt-test", role: "client" },
    { _id: clientB, name: "Client B", email: `catalog-b-${fixture}@intervia.test`, password: "unused-by-jwt-test", role: "client" },
    { _id: technician, name: "Technician", email: `catalog-t-${fixture}@intervia.test`, password: "unused-by-jwt-test", role: "technician" },
  ]);
  await Sector.create([
    { _id: activeSector, code: `ACTIVE-${fixture}`, label: "Active sector" },
    { _id: inactiveSector, code: `INACTIVE-${fixture}`, label: "Inactive sector", active: false },
  ]);
  const location = { type: "Point", coordinates: [-7.619, 33.592] };
  await Site.create([
    { _id: siteA, name: "Site A", address: "Test address A", owner: clientA, sector: activeSector, location },
    { _id: siteB, name: "Site B", address: "Test address B", owner: clientB, sector: inactiveSector, location },
  ]);
}, 10000);

afterAll(async () => {
  if (mongoose.connection.readyState !== 1) return;

  try {
    await Promise.all([
      Site.deleteMany({ _id: { $in: [siteA, siteB] } }),
      Sector.deleteMany({ _id: { $in: [activeSector, inactiveSector] } }),
      User.deleteMany({ _id: { $in: [clientA, clientB, technician] } }),
    ]);
  } finally {
    await mongoose.disconnect();
  }
});

test.each(["/api/secteurs", "/api/sites"])("GET %s rejects unauthenticated requests", async (path) => {
  await request(app).get(path).expect(401);
});

test("the sector catalog excludes inactive sectors", async () => {
  const { body } = await asUser(clientA, "/api/secteurs").expect(200);
  const sectorIds = body.sectors.map((sector) => sector._id);
  expect(sectorIds).toContain(activeSector.toString());
  expect(sectorIds).not.toContain(inactiveSector.toString());
  expect(body.sectors.every((sector) => sector.active)).toBe(true);
});

test("each client sees only their own sites even when an owner query parameter is supplied", async () => {
  const first = await asUser(clientA, `/api/sites?owner=${clientB}`).expect(200);
  const second = await asUser(clientB, "/api/sites").expect(200);
  expect(first.body.sites.map((site) => site._id)).toEqual([siteA.toString()]);
  expect(second.body.sites.map((site) => site._id)).toEqual([siteB.toString()]);
});

test("a technician cannot list client sites", async () => {
  await asUser(technician, "/api/sites").expect(403);
});
