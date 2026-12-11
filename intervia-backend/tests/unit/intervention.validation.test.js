import createInterventionSchema from "../../src/validations/intervention.validation.js";

const report = {
  title: "Broken pump",
  description: "Water is leaking from the pump.",
  site: "65f000000000000000000001",
};

test("accepts a valid report and trims its text", () => {
  expect(createInterventionSchema.parse({
    ...report,
    title: "  Broken pump  ",
    description: "  Water is leaking from the pump.  ",
  })).toEqual(report);
});

test.each([
  ["a blank title", { title: "   " }],
  ["a blank description", { description: " " }],
  ["a missing site", { site: undefined }],
  ["a short site ID", { site: "bad-id" }],
  ["a non-hex site ID", { site: "z".repeat(24) }],
])("rejects %s", (_label, changes) => {
  expect(createInterventionSchema.safeParse({ ...report, ...changes }).success).toBe(false);
});

test.each(["client", "sector", "location", "status", "history"])(
  "rejects client-supplied %s",
  (field) => {
    expect(createInterventionSchema.safeParse({ ...report, [field]: "unexpected" }).success).toBe(false);
  },
);
