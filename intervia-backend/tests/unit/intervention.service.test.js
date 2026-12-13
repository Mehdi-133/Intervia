import { jest } from "@jest/globals";

const isAssignedMission = jest.fn();
const updateMissionStatus = jest.fn();
const assignOpenIntervention = jest.fn();
const hasActiveMission = jest.fn();
const isOpenInterventionWithinRadius = jest.fn();
const findTechnicianSearchState = jest.fn();

jest.unstable_mockModule("../../src/repositories/intervention.repository.js", () => ({
  appendInterventionNote: jest.fn(),
  assignOpenIntervention,
  findInterventionForParticipant: jest.fn(),
  findNearbyInterventions: jest.fn(),
  hasActiveMission,
  hasInterventionParticipant: jest.fn(),
  insertIntervention: jest.fn(),
  isAssignedMission,
  updateMissionStatus,
  isOpenInterventionWithinRadius,
}));
jest.unstable_mockModule("../../src/repositories/user.repository.js", () => ({
  findTechnicianSearchState,
}));

const { claimIntervention, transitionMission } = await import("../../src/services/intervention.service.js");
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

test("refuses completion for an assigned mission that has not started", async () => {
  updateMissionStatus.mockResolvedValue(null);
  isAssignedMission.mockResolvedValue(true);

  await expect(transitionMission("report-id", "tech-id", "terminee"))
    .rejects.toMatchObject({ statusCode: 409 });
  expect(updateMissionStatus).toHaveBeenCalledWith(
    "report-id", "tech-id", "in_progress", "completed", expect.any(Date),
  );
});
