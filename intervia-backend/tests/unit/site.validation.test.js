import createSiteSchema from "../../src/validations/site.validation.js";

const validSite = {
  name: "Workshop",
  address: "Casablanca",
  sector: "65f000000000000000000001",
  location: { type: "Point", coordinates: [-7.59, 33.57] },
};

test("trims the site name and address and keeps coordinates in GeoJSON order", () => {
  const input = { ...validSite, name: "  Workshop  ", address: "  Casablanca  " };
  expect(createSiteSchema.parse(input)).toEqual(validSite);
});

test.each([
  [[-180, -90]],
  [[180, 90]],
])("accepts coordinates on the boundary %j", (coordinates) => {
  const input = { ...validSite, location: { type: "Point", coordinates } };
  expect(createSiteSchema.safeParse(input).success).toBe(true);
});

test.each([
  ["a blank name", { name: "   " }],
  ["a blank address", { address: "" }],
  ["a malformed sector ID", { sector: "bad-id" }],
  ["an owner supplied in the body", { owner: "65f000000000000000000002" }],
  ["missing location", { location: undefined }],
  ["a non-Point geometry", { location: { type: "LineString", coordinates: [-7.59, 33.57] } }],
])("rejects %s", (_case, changes) => {
  expect(createSiteSchema.safeParse({ ...validSite, ...changes }).success).toBe(false);
});

test.each([
  ["longitude below -180", [-180.01, 33.57]],
  ["longitude above 180", [180.01, 33.57]],
  ["latitude below -90", [-7.59, -90.01]],
  ["latitude above 90", [-7.59, 90.01]],
  ["only one coordinate", [-7.59]],
  ["a third coordinate", [-7.59, 33.57, 20]],
  ["a numeric string", ["-7.59", 33.57]],
])("rejects %s", (_case, coordinates) => {
  const input = { ...validSite, location: { type: "Point", coordinates } };
  expect(createSiteSchema.safeParse(input).success).toBe(false);
});
