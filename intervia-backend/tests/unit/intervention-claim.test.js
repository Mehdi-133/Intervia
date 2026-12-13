import { jest } from "@jest/globals";

const assignOpenIntervention = jest.fn();
const hasActiveMission = jest.fn();
const isOpenInterventionWithinRadius = jest.fn();
const findTechnicianSearchState = jest.fn();

jest.unstable_mockModule("../../src/repositories/intervention.repository.js", () => ({
  assignOpenIntervention,
  findInterventionForParticipant: jest.fn(),
  findNearbyInterventions: jest.fn(),
  hasActiveMission,
  insertIntervention: jest.fn(),
  isAssignedMission: jest.fn(),
  updateMissionStatus: jest.fn(),
  isOpenInterventionWithinRadius,
}));
jest.unstable_mockModule("../../src/repositories/user.repository.js", () => ({
  findTechnicianSearchState,
}));

const { claimIntervention } = await import("../../src/services/intervention.service.js");
const location = { type: "Point", coordinates: [0, 0] };
const ready = { availability: true, location };

beforeEach(() => {
  jest.resetAllMocks();
  findTechnicianSearchState.mockResolvedValue(ready);
  hasActiveMission.mockResolvedValue(false);
  isOpenInterventionWithinRadius.mockResolvedValue(true);
});

test("passes the technician and a server date to the atomic assignment", async () => {
  const assigned = { status: "assigned", technician: "tech-id" };
  assignOpenIntervention.mockResolvedValue(assigned);

  await expect(claimIntervention("report-id", "tech-id", 5)).resolves.toBe(assigned);
  expect(isOpenInterventionWithinRadius).toHaveBeenCalledWith("report-id", location, 5);
  expect(assignOpenIntervention).toHaveBeenCalledWith("report-id", "tech-id", expect.any(Date));
});

test.each([
  ["unavailable", { ...ready, availability: false }, false, true],
  ["without a position", { availability: true }, false, true],
  ["already assigned", ready, true, true],
  ["outside the radius", ready, false, false],
])("refuses a claim when %s", async (_case, technician, busy, withinRadius) => {
  findTechnicianSearchState.mockResolvedValue(technician);
  hasActiveMission.mockResolvedValue(busy);
  isOpenInterventionWithinRadius.mockResolvedValue(withinRadius);

  await expect(claimIntervention("report-id", "tech-id", 5)).rejects.toMatchObject({ statusCode: 409 });
  expect(assignOpenIntervention).not.toHaveBeenCalled();
});
