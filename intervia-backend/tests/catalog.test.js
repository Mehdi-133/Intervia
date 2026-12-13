import { jest } from "@jest/globals";
import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import { env } from "../src/config/env.js";
import Intervention from "../src/models/intervention.model.js";
import Sector from "../src/models/sector.model.js";
import Site from "../src/models/site.model.js";
import User from "../src/models/user.model.js";

const fixture = randomUUID();
const [clientA, clientB, technician, activeSector, inactiveSector, siteA, siteB, alternateSector, nearbyTechnician] =
  Array.from({ length: 9 }, () => new mongoose.Types.ObjectId());

function asUser(id, apiRequest) {
  const token = jwt.sign({}, env.jwtSecret, {
    subject: id.toString(),
    expiresIn: "1m",
    algorithm: "HS256",
  });
  return apiRequest.set("Authorization", `Bearer ${token}`);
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
    { _id: nearbyTechnician, name: "Nearby Technician", email: `nearby-t-${fixture}@intervia.test`, password: "unused-by-jwt-test", role: "technician" },
  ]);
  await Sector.create([
    { _id: activeSector, code: `ACTIVE-${fixture}`, label: "Active sector" },
    { _id: alternateSector, code: `ALTERNATE-${fixture}`, label: "Alternate active sector" },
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
      Intervention.deleteMany({ client: { $in: [clientA, clientB] } }),
      Site.deleteMany({ owner: { $in: [clientA, clientB, technician] } }),
      Sector.deleteMany({ _id: { $in: [activeSector, inactiveSector, alternateSector] } }),
      User.deleteMany({ _id: { $in: [clientA, clientB, technician, nearbyTechnician] } }),
    ]);
  } finally {
    await mongoose.disconnect();
  }
});

test.each(["/api/secteurs", "/api/sites"])("GET %s rejects unauthenticated requests", async (path) => {
  await request(app).get(path).expect(401);
});

test("the sector catalog excludes inactive sectors", async () => {
  const { body } = await asUser(clientA, request(app).get("/api/secteurs")).expect(200);
  const sectorIds = body.sectors.map((sector) => sector._id);
  expect(sectorIds).toContain(activeSector.toString());
  expect(sectorIds).not.toContain(inactiveSector.toString());
  expect(body.sectors.every((sector) => sector.active)).toBe(true);
});

test("each client sees only their own sites even when an owner query parameter is supplied", async () => {
  const first = await asUser(clientA, request(app).get(`/api/sites?owner=${clientB}`)).expect(200);
  const second = await asUser(clientB, request(app).get("/api/sites")).expect(200);
  expect(first.body.sites.map((site) => site._id)).toEqual([siteA.toString()]);
  expect(second.body.sites.map((site) => site._id)).toEqual([siteB.toString()]);
});

test("a technician cannot list client sites", async () => {
  await asUser(technician, request(app).get("/api/sites")).expect(403);
});

describe("POST /api/sites", () => {
  const name = `Workshop ${fixture}`;
  const siteInput = {
    name: `  ${name}  `,
    address: "  Casablanca  ",
    sector: activeSector.toString(),
    location: { type: "Point", coordinates: [-7.59, 33.57] },
  };

  function postSite(userId, data = siteInput) {
    return asUser(userId, request(app).post("/api/sites")).send(data);
  }

  test("requires authentication", async () => {
    await request(app).post("/api/sites").send(siteInput).expect(401);
  });

  test("rejects technicians", async () => {
    await postSite(technician).expect(403);
  });

  test("rejects an invalid GeoJSON Point", async () => {
    await postSite(clientA, {
      ...siteInput,
      location: { type: "Point", coordinates: [-7.59, 91] },
    }).expect(400, { status: "error", message: "Invalid site data" });
  });

  test.each([
    ["inactive", inactiveSector],
    ["missing", new mongoose.Types.ObjectId()],
  ])("rejects a sector that is %s", async (_case, sectorId) => {
    await postSite(clientA, { ...siteInput, sector: sectorId.toString() })
      .expect(400, { status: "error", message: "Select an active sector" });
  });

  test("rejects a client-supplied owner without creating a site", async () => {
    const spoofedName = `Spoofed ${fixture}`;
    await postSite(clientA, { ...siteInput, name: spoofedName, owner: clientB.toString() })
      .expect(400, { status: "error", message: "Invalid site data" });
    expect(await Site.exists({ name: spoofedName })).toBeNull();
  });

  test("creates a site for the signed-in client and keeps it out of other clients’ results", async () => {
    const { body } = await postSite(clientA).expect(201);
    expect(body.site).toMatchObject({
      name,
      address: "Casablanca",
      owner: clientA.toString(),
      sector: activeSector.toString(),
      location: siteInput.location,
    });

    const ownerSites = await asUser(clientA, request(app).get("/api/sites")).expect(200);
    const otherSites = await asUser(clientB, request(app).get("/api/sites")).expect(200);
    expect(ownerSites.body.sites.map((site) => site._id)).toContain(body.site._id);
    expect(otherSites.body.sites.map((site) => site._id)).toEqual([siteB.toString()]);
  });
});

describe("PATCH /api/sites/:id", () => {
  const path = `/api/sites/${siteA}`;
  const location = { type: "Point", coordinates: [-7.62, 33.59] };

  function patchSite(userId, updates) {
    return asUser(userId, request(app).patch(path)).send(updates);
  }

  test("requires a client session and only lets the owner update the site", async () => {
    await request(app).patch(path).send({ name: "Renamed" }).expect(401);
    await patchSite(technician, { name: "Renamed" }).expect(403);
    await patchSite(clientB, { name: "Renamed" }).expect(404);
    await asUser(clientB, request(app).get(path)).expect(404);
    await patchSite(clientA, { owner: clientB.toString() }).expect(400);
    const { body } = await asUser(clientA, request(app).get(path)).expect(200);
    expect(body.site).toMatchObject({ owner: clientA.toString(), name: "Site A" });
  });

  test("accepts valid geography before reporting and rejects it after the first report", async () => {
    await patchSite(clientA, { sector: inactiveSector.toString() }).expect(400);
    await patchSite(clientA, { location: { ...location, coordinates: [181, 0] } }).expect(400);
    const details = await asUser(clientA, request(app).get(path)).expect(200);
    expect(details.body.site.geographyLocked).toBe(false);
    const edited = await patchSite(clientA, { location, sector: alternateSector.toString() }).expect(200);
    expect(edited.body.site).toMatchObject({ location, sector: alternateSector.toString() });

    const reports = mongoose.connection.collection("interventions");
    const reportId = new mongoose.Types.ObjectId();
    await reports.insertOne({ _id: reportId, site: siteA });
    try {
      const details = await asUser(clientA, request(app).get(path)).expect(200);
      expect(details.body.site.geographyLocked).toBe(true);
      await patchSite(clientA, {
        name: "Rejected rename",
        location: { ...location, coordinates: [-7.6, 33.6] },
      }).expect(409);
      await patchSite(clientA, { sector: activeSector.toString() }).expect(409);
      const persisted = await asUser(clientA, request(app).get(path)).expect(200);
      expect(persisted.body.site).toMatchObject({
        name: edited.body.site.name, location, sector: alternateSector.toString(),
      });

      const updated = await patchSite(clientA, {
        name: "Updated name",
        address: "Updated address",
        location,
        sector: alternateSector.toString(),
      }).expect(200);
      expect(updated.body.site).toMatchObject({
        name: "Updated name", address: "Updated address",
        sector: alternateSector.toString(), location,
      });
    } finally {
      await reports.deleteOne({ _id: reportId });
    }
  });

  test("keeps geography locked when the site has a first-report timestamp", async () => {
    await Site.updateOne({ _id: siteA }, { firstReportAt: new Date() });
    await patchSite(clientA, { location: { ...location, coordinates: [-7.61, 33.6] } }).expect(409);
    await patchSite(clientA, { address: "Updated after reporting" }).expect(200);
  });
});

describe("POST /api/interventions", () => {
  const path = "/api/interventions";
  const location = { type: "Point", coordinates: [-7.59, 33.57] };
  const report = { title: "Broken pump", description: "Water is leaking." };

  function post(user, site) {
    return asUser(user, request(app).post(path)).send({ ...report, site: String(site) });
  }

  function createReportSite() {
    return Site.create({ name: "Report site", address: "Test address", owner: clientA, sector: activeSector, location });
  }

  test("checks authorization, ownership, input and active sector", async () => {
    await request(app).post(path).send(report).expect(401);
    await post(technician, siteA).expect(403);
    await post(clientA, "bad-id").expect(400);
    await post(clientA, siteB).expect(404);
    await post(clientB, siteB).expect(400);
    expect((await Site.findById(siteB)).firstReportAt).toBeUndefined();
    expect(await Intervention.exists({ site: siteB })).toBeNull();
  });

  test.each(["title", "description", "site"])("rejects a missing %s without saving or locking", async (field) => {
    const site = await createReportSite();
    const payload = { ...report, site: site.id };
    delete payload[field];

    await asUser(clientA, request(app).post(path)).send(payload).expect(400);
    expect(await Intervention.exists({ site: site._id })).toBeNull();
    expect((await Site.findById(site.id)).firstReportAt).toBeUndefined();
  });

  test("saves the report and first history event and preserves the lock on later reports", async () => {
    const site = await createReportSite();
    const { body } = await post(clientA, site.id).expect(201);
    const saved = await Intervention.findById(body.intervention._id).lean();
    expect(saved).toMatchObject({
      ...report, site: site._id, client: clientA, sector: activeSector, location,
      status: "reported", history: [{ author: clientA, status: "reported", date: expect.any(Date) }],
    });
    expect(body.intervention).toMatchObject({
      ...report,
      site: site.id,
      client: clientA.toString(),
      sector: activeSector.toString(),
      location,
      status: "reported",
      history: [{ author: clientA.toString(), status: "reported", date: saved.history[0].date.toISOString() }],
    });
    expect((await Site.findById(site.id)).firstReportAt).toEqual(saved.history[0].date);
    await post(clientA, site.id).expect(201);
    expect((await Site.findById(site.id)).firstReportAt).toEqual(saved.history[0].date);
    const edit = (changes) => asUser(clientA, request(app).patch(`/api/sites/${site.id}`)).send(changes);
    await edit({ sector: alternateSector.toString() }).expect(409);
    await edit({ location: { ...location, coordinates: [-7.61, 33.59] } }).expect(409);
    await edit({ name: "Still editable" }).expect(200);
  });

  test("rolls back the site lock if the report insert fails", async () => {
    const site = await createReportSite();
    const insert = jest.spyOn(Intervention, "create").mockRejectedValueOnce(new Error("Test insert failure"));
    try {
      await post(clientA, site.id).expect(500);
    } finally {
      insert.mockRestore();
    }
    expect((await Site.findById(site.id)).firstReportAt).toBeUndefined();
    expect(await Intervention.exists({ site: site._id })).toBeNull();
  });
});

describe("GET /api/interventions", () => {
  const path = "/api/interventions";
  const location = { type: "Point", coordinates: [-7.59, 33.57] };

  function get(user, suffix = "") {
    return asUser(user, request(app).get(path + suffix));
  }

  function createReport(client, sector, status, assignee) {
    return Intervention.create({
      title: "Pump maintenance",
      description: "Test report",
      site: client.equals(clientA) ? siteA : siteB,
      client,
      sector,
      location,
      status,
      technician: assignee,
      history: [{ author: client, status: "reported", date: new Date() }],
    });
  }

  test("scopes the unfiltered list to the signed-in client", async () => {
    const ownReport = await createReport(clientA, activeSector, "reported");
    const otherReport = await createReport(clientB, activeSector, "reported");

    const { body } = await get(clientA).expect(200);
    expect(body.interventions.map(({ _id }) => _id)).toContain(ownReport.id);
    expect(body.interventions.every(({ client }) => client === clientA.toString())).toBe(true);

    const otherList = await get(clientB).expect(200);
    expect(otherList.body.interventions.map(({ _id }) => _id)).toEqual([otherReport.id]);
  });

  test("applies status and sector alone and together without leaking another client's reports", async () => {
    const match = await createReport(clientA, alternateSector, "in_progress");
    const sectorOnly = await createReport(clientA, alternateSector, "assigned");
    const statusOnly = await createReport(clientA, activeSector, "in_progress");
    await createReport(clientB, alternateSector, "in_progress");

    const cases = [
      ["?status=in_progress", [match.id, statusOnly.id]],
      [`?sector=${alternateSector}`, [match.id, sectorOnly.id]],
      [`?status=in_progress&sector=${alternateSector}`, [match.id]],
      [`?status=completed&sector=${alternateSector}`, []],
    ];

    for (const [query, expectedIds] of cases) {
      const { body } = await get(clientA, query).expect(200);
      expect(body.interventions.map(({ _id }) => _id).sort()).toEqual(expectedIds.sort());
    }
  });

  test.each(["?status=unknown", "?sector=bad-id"])("rejects invalid filters (%s)", async (query) => {
    await get(clientA, query).expect(400);
  });

  test("requires authentication and hides unassigned reports from technicians", async () => {
    await request(app).get(path).expect(401);
    await get(technician).expect(200, { interventions: [] });
  });

  test("returns site and history only to the reporting client or assigned technician", async () => {
    const report = await createReport(clientA, activeSector, "reported");
    const detail = `/${report.id}`;

    await get(clientB, detail).expect(404);
    await get(technician, detail).expect(404);
    const { body } = await get(clientA, detail).expect(200);
    expect(body.intervention).toMatchObject({
      site: { _id: siteA.toString() },
      status: "reported",
      history: [{ author: clientA.toString(), status: "reported" }],
    });

    await Intervention.updateOne({ _id: report.id }, { technician, status: "assigned" });
    await get(technician, detail).expect(200);
    await Intervention.updateOne({ _id: report.id }, { $set: { status: "completed" } });
  });
});

test("only a technician can save a valid position and its server timestamp", async () => {
  const path = "/api/techniciens/me/position";
  const location = { type: "Point", coordinates: [-7.59, 33.57] };
  const patch = (user, body) => asUser(user, request(app).patch(path)).send(body);

  await request(app).get(path).expect(401);
  await asUser(clientA, request(app).get(path)).expect(403);
  await asUser(technician, request(app).get(path)).expect(200, {});

  await request(app).patch(path).send({ location }).expect(401);
  await patch(clientA, { location }).expect(403);
  await patch(technician, { location: { ...location, coordinates: [-7.59, 91] } }).expect(400);
  await patch(technician, { location, positionUpdatedAt: "2000-01-01" }).expect(400);

  const earliest = Date.now();
  const { body } = await patch(technician, { location }).expect(200);
  const saved = await User.findById(technician).lean();
  const updatedAt = Date.parse(body.positionUpdatedAt);

  expect(updatedAt).toBeGreaterThanOrEqual(earliest);
  expect(updatedAt).toBeLessThanOrEqual(Date.now());
  expect(body).toEqual({ location, positionUpdatedAt: saved.positionUpdatedAt.toISOString() });
  expect(saved.location).toEqual(location);
  await asUser(technician, request(app).get(path)).expect(200, body);
});

test("nearby search enforces technician eligibility and returns at most five public results by distance", async () => {
  const availabilityPath = "/api/techniciens/me/disponibilite";
  const nearbyPath = "/api/interventions/proches";
  const search = (radiusKm) => asUser(nearbyTechnician, request(app).get(nearbyPath)).query({ radiusKm });
  const availability = (user, value) => asUser(user, request(app).patch(availabilityPath)).send({ availability: value });
  const origin = { type: "Point", coordinates: [0, 0] };

  await request(app).get(nearbyPath).query({ radiusKm: 1 }).expect(401);
  await asUser(clientA, request(app).get(nearbyPath)).query({ radiusKm: 1 }).expect(403);
  await asUser(clientA, request(app).get(availabilityPath)).expect(403);
  await asUser(nearbyTechnician, request(app).get(availabilityPath)).expect(200, { availability: false });
  await availability(clientA, true).expect(403);
  await availability(nearbyTechnician, "true").expect(400);
  await search(1).expect(409, { status: "error", message: "Set your availability before searching" });
  await availability(nearbyTechnician, true).expect(200, { availability: true });
  await asUser(nearbyTechnician, request(app).get(availabilityPath)).expect(200, { availability: true });
  await search(1).expect(409, { status: "error", message: "Save your position before searching" });
  await asUser(nearbyTechnician, request(app).patch("/api/techniciens/me/position")).send({ location: origin }).expect(200);
  await search(undefined).expect(400);
  await search("abc").expect(400);
  await search(0.09).expect(400);
  await search(50.01).expect(400);

  await Intervention.init();
  expect(await Intervention.collection.indexes()).toEqual(expect.arrayContaining([
    expect.objectContaining({ key: { location: "2dsphere" } }),
  ]));
  const site = await Site.create({
    name: "Nearby workshop",
    address: "Test address",
    owner: clientA,
    sector: activeSector,
    location: origin,
  });
  const createReport = (longitude, changes = {}) => Intervention.create({
    title: "Nearby pump",
    description: "Private report description",
    client: clientA,
    site: site._id,
    sector: activeSector,
    location: { ...origin, coordinates: [longitude, 0] },
    history: [{ author: clientA, status: "reported", date: new Date() }],
    ...changes,
  });
  const open = await Promise.all([0.001, 0.002, 0.003, 0.004, 0.005, 0.006].map((longitude) => createReport(longitude)));
  const assigned = await createReport(0, { status: "assigned", technician: nearbyTechnician });
  await search(1).expect(409, { status: "error", message: "Finish your active mission before searching" });
  await Intervention.updateOne({ _id: assigned.id }, { $set: { status: "completed" } });

  await createReport(0, { status: "assigned", technician });
  await createReport(0.02);
  await search(0.1).expect(200, { interventions: [] });
  const closer = await search(0.35).expect(200);
  expect(closer.body.interventions.map(({ _id }) => _id)).toEqual(open.slice(0, 3).map(({ id }) => id));

  const { body } = await search(1).expect(200);
  expect(body.interventions.map(({ _id }) => _id)).toEqual(open.slice(0, 5).map(({ id }) => id));
  expect(body.interventions[0]).toEqual({
    _id: open[0].id,
    title: open[0].title,
    siteName: site.name,
    sector: activeSector.toString(),
    distanceKm: expect.any(Number),
    coordinates: [0.001, 0],
  });
  body.interventions.forEach(({ distanceKm }, index) => {
    expect(distanceKm).toBeCloseTo(0.11132 * (index + 1), 3);
  });
  await search(50).expect(200);
});

describe("Technician mission lifecycle", () => {
  const location = { type: "Point", coordinates: [0, 0] };
  let technicians;
  let reports;

  beforeEach(async () => {
    await Intervention.init();
    technicians = await User.create(["first", "second"].map((name) => ({
      name,
      email: `claim-${name}-${randomUUID()}@intervia.test`,
      password: "unused-by-jwt-test",
      role: "technician",
      availability: true,
      location,
    })));
    reports = await Intervention.create(["Pump", "Breaker"].map((title) => ({
      title,
      description: "Test report",
      site: siteA,
      client: clientA,
      sector: activeSector,
      location,
      status: "reported",
      history: [{ status: "reported", date: new Date(), author: clientA }],
    })));
  });

  afterEach(async () => {
    if (technicians) await User.deleteMany({ _id: { $in: technicians.map(({ _id }) => _id) } });
  });

  function claim(userId, reportId, radiusKm = 1) {
    return asUser(userId, request(app).patch(`/api/interventions/${reportId}/prise-en-charge`)).send({ radiusKm });
  }

  test.each([
    ["two technicians claim one report", 1, 0],
    ["one technician claims two reports", 0, 1],
  ])("%s and only one assignment is recorded", async (_case, technicianIndex, reportIndex) => {
    const responses = await Promise.all([
      claim(technicians[0].id, reports[0].id),
      claim(technicians[technicianIndex].id, reports[reportIndex].id),
    ]);
    expect(responses.map(({ status }) => status).sort()).toEqual([200, 409]);
    const { intervention } = responses.find(({ status }) => status === 200).body;

    const saved = await Intervention.find({ _id: { $in: reports.map(({ _id }) => _id) } }).lean();
    const [assigned] = saved.filter(({ status }) => status === "assigned");
    expect(saved.map(({ status }) => status).sort()).toEqual(["assigned", "reported"]);
    expect(assigned._id.toString()).toBe(intervention._id);
    expect(assigned.technician.toString()).toBe(intervention.technician);
    expect(assigned.history.map(({ status }) => status)).toEqual(["reported", "assigned"]);
    expect(assigned.history[1]).toMatchObject({ author: assigned.technician, date: expect.any(Date) });
    expect(saved.find(({ status }) => status === "reported").history).toHaveLength(1);
  });

  test("enforces role, valid radius, and distance", async () => {
    const [report] = reports;
    const [technician] = technicians;
    await claim(clientA, report.id).expect(403);
    await claim(technician.id, report.id, 50.1).expect(400);
    await User.updateOne({ _id: technician._id }, { $set: { "location.coordinates": [1, 0] } });
    await claim(technician.id, report.id, 50).expect(409);
    const saved = await Intervention.findById(report.id).lean();
    expect(saved.status).toBe("reported");
    expect(saved.history).toHaveLength(1);
  });
  test("lists only the assignee's missions and permits start then completion while unavailable", async () => {
    const [report, nextReport] = reports;
    const [assignee, other] = technicians;
    const list = (userId) => asUser(userId, request(app).get("/api/interventions"));
    const update = (userId, status) => asUser(userId, request(app).patch(`/api/interventions/${report.id}/statut`))
      .send({ status });
    const search = () => asUser(assignee.id, request(app).get("/api/interventions/proches")).query({ radiusKm: 1 });

    await claim(assignee.id, report.id).expect(200);
    const { body } = await list(assignee.id).expect(200);
    expect(body.interventions.map(({ _id }) => _id)).toEqual([report.id]);
    await list(other.id).expect(200, { interventions: [] });

    await update(other.id, "en_cours").expect(404);
    await update(clientA, "en_cours").expect(403);
    await update(assignee.id, "reported").expect(400);
    await update(assignee.id, "terminee").expect(409);
    await search().expect(409);

    await asUser(assignee.id, request(app).patch("/api/techniciens/me/disponibilite"))
      .send({ availability: false }).expect(200);
    const started = await Promise.all([update(assignee.id, "en_cours"), update(assignee.id, "en_cours")]);
    expect(started.map(({ status }) => status).sort()).toEqual([200, 409]);
    expect(started.find(({ status }) => status === 200).body.intervention.status).toBe("in_progress");

    const completed = await update(assignee.id, "terminee").expect(200);
    await update(assignee.id, "terminee").expect(409);
    await update(assignee.id, "en_cours").expect(409);
    const saved = await Intervention.findById(report.id).lean();
    expect(saved.status).toBe("completed");
    expect(saved.technician.toString()).toBe(assignee.id);
    expect(saved.history.map(({ status }) => status)).toEqual(["reported", "assigned", "in_progress", "completed"]);
    expect(saved.history.slice(2).every(({ author }) => author.toString() === assignee.id)).toBe(true);
    expect(saved.completedAt).toEqual(saved.history.at(-1).date);
    expect(completed.body.intervention.completedAt).toBe(saved.completedAt.toISOString());
    expect((await User.findById(assignee.id)).availability).toBe(false);

    await asUser(assignee.id, request(app).patch("/api/techniciens/me/disponibilite"))
      .send({ availability: true }).expect(200);
    const available = await search().expect(200);
    expect(available.body.interventions.map(({ _id }) => _id)).toContain(nextReport.id);
    await claim(assignee.id, nextReport.id).expect(200);
  });

  test("participants can add valid notes and still read them after closure", async () => {
    const [report] = reports;
    const [assignee, other] = technicians;
    const path = `/api/interventions/${report.id}`;
    const addNote = (user, body) => asUser(user, request(app).post(`${path}/notes`)).send(body);
    const transition = (status) => asUser(assignee.id, request(app).patch(`${path}/statut`)).send({ status });

    await request(app).post(`${path}/notes`).send({ text: "No token" }).expect(401);
    await addNote(assignee.id, { text: "Before assignment" }).expect(404);
    await claim(assignee.id, report.id).expect(200);
    await addNote(other.id, { text: "Wrong technician" }).expect(404);
    await addNote(clientB, { text: "Wrong client" }).expect(404);

    await addNote(clientA, { text: "   " }).expect(400);
    await addNote(clientA, { text: "x".repeat(1001) }).expect(400);
    await addNote(clientA, { text: "Forged", author: other.id }).expect(400);
    await addNote(clientA, { text: "Forged", date: "2000-01-01" }).expect(400);

    const before = Date.now();
    const clientNote = (await addNote(clientA, { text: "  Pump stopped  " }).expect(201)).body.note;
    expect(clientNote).toMatchObject({ text: "Pump stopped", author: clientA.toString() });
    expect(Date.parse(clientNote.date)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(clientNote.date)).toBeLessThanOrEqual(Date.now());

    const technicianNote = (await addNote(assignee.id, { text: "x".repeat(1000) }).expect(201)).body.note;
    expect(technicianNote).toMatchObject({ text: "x".repeat(1000), author: assignee.id });

    await transition("en_cours").expect(200);
    await transition("terminee").expect(200);
    await addNote(clientA, { text: "After completion" }).expect(409);
    await addNote(assignee.id, { text: "After completion" }).expect(409);
    const { body } = await asUser(clientA, request(app).get(path)).expect(200);
    expect(body.intervention.notes).toMatchObject([
      { ...clientNote, author: { _id: clientA.toString(), name: "Client A" } },
      { ...technicianNote, author: { _id: assignee.id, name: assignee.name } },
    ]);
  });

  test("a note racing completion is stored only if its write wins", async () => {
    const [report] = reports;
    const [assignee] = technicians;
    const path = `/api/interventions/${report.id}`;

    await claim(assignee.id, report.id).expect(200);
    await asUser(assignee.id, request(app).patch(`${path}/statut`)).send({ status: "en_cours" }).expect(200);

    const [note, completion] = await Promise.all([
      asUser(clientA, request(app).post(`${path}/notes`)).send({ text: "Concurrent note" }),
      asUser(assignee.id, request(app).patch(`${path}/statut`)).send({ status: "terminee" }),
    ]);
    expect(completion.status).toBe(200);
    expect([201, 409]).toContain(note.status);

    const saved = await Intervention.findById(report.id).lean();
    expect(saved.status).toBe("completed");
    const winningNotes = completion.body.intervention.notes.map(({ _id }) => _id);
    expect(saved.notes.map(({ _id }) => _id.toString())).toEqual(winningNotes);
    expect(winningNotes).toEqual(note.status === 201 ? [note.body.note._id] : []);
  });

  test("both participants see exactly one attributed event per successful lifecycle step", async () => {
    const [assignee, other] = technicians;
    const site = await Site.create({
      name: "History workshop", address: "Test address", owner: clientA, sector: activeSector, location,
    });
    const startedAt = Date.now();
    const creation = await asUser(clientA, request(app).post("/api/interventions"))
      .send({ title: "Lifecycle report", description: "Complete history test", site: site.id })
      .expect(201);
    const id = creation.body.intervention._id;
    const path = `/api/interventions/${id}`;
    const get = (userId) => asUser(userId, request(app).get(path));
    const advance = (status) => asUser(assignee.id, request(app).patch(`${path}/statut`)).send({ status });

    await get(assignee.id).expect(404);
    await claim(assignee.id, id).expect(200);
    await claim(other.id, id).expect(409);
    await advance("terminee").expect(409);
    await advance("en_cours").expect(200);
    await advance("en_cours").expect(409);
    const completion = await advance("terminee").expect(200);
    await advance("terminee").expect(409);

    const ownerView = await get(clientA).expect(200);
    const assigneeView = await get(assignee.id).expect(200);
    await get(clientB).expect(404);
    await get(other.id).expect(404);

    const { history } = ownerView.body.intervention;
    expect(assigneeView.body.intervention.history).toEqual(history);
    expect(completion.body.intervention.history).toEqual(history);
    expect(history.map(({ status }) => status)).toEqual(["reported", "assigned", "in_progress", "completed"]);
    expect(history.map(({ author, authorName }) => [author, authorName])).toEqual([
      [clientA.toString(), "Client A"],
      [assignee.id, assignee.name],
      [assignee.id, assignee.name],
      [assignee.id, assignee.name],
    ]);
    const dates = history.map(({ date }) => Date.parse(date));
    expect(dates).toEqual([...dates].sort((first, second) => first - second));
    expect(dates[0]).toBeGreaterThanOrEqual(startedAt);
    expect(history.at(-1).date).toBe(ownerView.body.intervention.completedAt);
  });

});

describe("GET /api/statistiques/secteurs", () => {
  const path = "/api/statistiques/secteurs";
  const period = { from: "2025-04-01", to: "2025-04-02" };

  function statistics(user, query = period) {
    return asUser(user, request(app).get(path)).query(query);
  }

  function report({ client = clientA, sector = activeSector, at, minutes }) {
    const createdAt = new Date(at);
    const completed = minutes !== undefined;

    return {
      title: "Sector statistics fixture",
      description: "Test report",
      client,
      site: client.equals(clientA) ? siteA : siteB,
      sector,
      location: { type: "Point", coordinates: [0, 0] },
      createdAt,
      status: completed ? "completed" : "reported",
      completedAt: completed ? new Date(createdAt.getTime() + minutes * 60_000) : undefined,
      history: [{ status: "reported", date: createdAt, author: client }],
    };
  }

  test("aggregates only the requesting client's reports by report date, including inactive sectors", async () => {
    await Intervention.insertMany([
      report({ at: "2025-04-01T00:00:00.000Z", minutes: 30 }),
      report({ at: "2025-04-02T23:59:59.999Z", minutes: 90 }),
      report({ at: "2025-04-02T10:00:00.000Z" }),
      report({ at: "2025-03-31T23:59:59.999Z", minutes: 15 }),
      report({ at: "2025-04-03T00:00:00.000Z", minutes: 3 }),
      report({ at: "2025-04-01T11:00:00.000Z", client: clientB, minutes: 10 }),
      report({ at: "2025-04-02T12:00:00.000Z", sector: inactiveSector }),
      report({ at: "2025-04-02T13:00:00.000Z", sector: alternateSector, minutes: 0 }),
    ]);

    const { body } = await statistics(clientA).expect(200);
    expect(body.sectors).toHaveLength(3);
    expect(body.sectors).toEqual(expect.arrayContaining([
      { sectorId: activeSector.toString(), label: "Active sector", total: 3, completed: 2, averageMinutes: 60 },
      { sectorId: inactiveSector.toString(), label: "Inactive sector", total: 1, completed: 0, averageMinutes: null },
      { sectorId: alternateSector.toString(), label: "Alternate active sector", total: 1, completed: 1, averageMinutes: 0 },
    ]));
    await statistics(clientB).expect(200, {
      sectors: [{ sectorId: activeSector.toString(), label: "Active sector", total: 1, completed: 1, averageMinutes: 10 }],
    });
    await statistics(clientA, { from: "2025-01-01", to: "2025-01-02" }).expect(200, { sectors: [] });
  });

  test("requires a client session and rejects invalid periods or caller-supplied client IDs", async () => {
    await request(app).get(path).expect(401);
    await statistics(technician).expect(403);
    await statistics(clientA, { from: "2025-02-30" }).expect(400);
    await statistics(clientA, { from: period.to, to: period.from }).expect(400);
    await statistics(clientA, { ...period, client: clientB.toString() }).expect(400);
  });
});
