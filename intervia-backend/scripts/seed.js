import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import Intervention, { activeMissionStatuses } from "../src/models/intervention.model.js";
import Sector from "../src/models/sector.model.js";
import Site from "../src/models/site.model.js";
import User from "../src/models/user.model.js";
import { demoInterventions } from "./demo-interventions.js";

const accounts = [
  { email: "demo-client-a@intervia.test", name: "Demo Client A", role: "client" },
  { email: "demo-client-b@intervia.test", name: "Demo Client B", role: "client" },
  { email: "demo-tech-a@intervia.test", name: "Demo Technician A", role: "technician" },
  { email: "demo-tech-b@intervia.test", name: "Demo Technician B", role: "technician" },
];

const sectors = [
  { code: "DEMO-ELEC", label: "Électricité", active: true },
  { code: "DEMO-PLUMB", label: "Plomberie", active: true },
  { code: "DEMO-LEGACY", label: "Équipements anciens", active: false },
];

const sites = [
  ["ea4f53f8117d982b2e823001", "demo-client-a@intervia.test", "DEMO-ELEC", "Atelier Centre", "Centre-ville, Casablanca", [-7.619, 33.592]],
  ["ea4f53f8117d982b2e823002", "demo-client-a@intervia.test", "DEMO-PLUMB", "Bureau Maârif", "Maârif, Casablanca", [-7.638, 33.583]],
  ["ea4f53f8117d982b2e823003", "demo-client-a@intervia.test", "DEMO-LEGACY", "Dépôt historique", "Roches Noires, Casablanca", [-7.584, 33.608]],
  ["ea4f53f8117d982b2e823004", "demo-client-b@intervia.test", "DEMO-ELEC", "Agence Anfa", "Anfa, Casablanca", [-7.664, 33.593]],
  ["ea4f53f8117d982b2e823005", "demo-client-b@intervia.test", "DEMO-PLUMB", "Entrepôt Sidi Maârouf", "Sidi Maârouf, Casablanca", [-7.643, 33.536]],
  ["ea4f53f8117d982b2e823006", "demo-client-b@intervia.test", "DEMO-ELEC", "Annexe Bouskoura", "Bouskoura", [-7.654, 33.449]],
];

const upsert = { upsert: true, returnDocument: "after", runValidators: true };

async function seed() {
  if (env.nodeEnv !== "development") {
    throw new Error("Run the demo seeder with NODE_ENV=development.");
  }

  const password = process.env.INTERVIA_SEED_PASSWORD;
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72) {
    throw new Error("Set INTERVIA_SEED_PASSWORD to at least 12 characters and at most 72 bytes.");
  }

  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  await Promise.all([User.init(), Sector.init(), Site.init(), Intervention.createIndexes()]);

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await mongoose.connection.transaction(async (session) => {
    const options = { ...upsert, session };
    const usersByEmail = new Map();
    for (const account of accounts) {
      const user = await User.findOneAndUpdate(
        { email: account.email },
        { $set: { ...account, password: passwordHash }, $setOnInsert: { availability: false } },
        options,
      );
      usersByEmail.set(account.email, user._id);
    }

    for (const [email, coordinates] of [
      ["demo-tech-a@intervia.test", [-7.619, 33.592]],
      ["demo-tech-b@intervia.test", [-7.643, 33.536]],
    ]) {
      await User.updateOne(
        { _id: usersByEmail.get(email), location: null },
        { $set: { location: { type: "Point", coordinates }, positionUpdatedAt: new Date() } },
        { session, runValidators: true },
      );
    }

    const sectorsByCode = new Map();
    for (const sector of sectors) {
      const saved = await Sector.findOneAndUpdate({ code: sector.code }, { $set: sector }, options);
      sectorsByCode.set(sector.code, saved._id);
    }

    const savedSites = [];
    for (const [_id, email, code, name, address, coordinates] of sites) {
      const site = await Site.findOneAndUpdate(
        { _id },
        { $setOnInsert: { name, address, owner: usersByEmail.get(email), sector: sectorsByCode.get(code), location: { type: "Point", coordinates } } },
        options,
      ).lean();
      savedSites.push(site);
    }

    const technician = usersByEmail.get("demo-tech-b@intervia.test");
    let inserted = 0;
    let skipped = 0;
    for (const report of demoInterventions(savedSites, technician)) {
      if (await Intervention.exists({ _id: report._id }).session(session)) continue;

      if (report.status === "assigned" && await Intervention.exists({
        technician, status: { $in: activeMissionStatuses },
      }).session(session)) {
        skipped += 1;
        continue;
      }

      await Intervention.create([report], { session, timestamps: false });
      await Site.updateOne(
        {
          _id: report.site,
          $or: [{ firstReportAt: null }, { firstReportAt: { $gt: report.createdAt } }],
        },
        { $set: { firstReportAt: report.createdAt } },
        { session },
      );
      inserted += 1;
    }

    return { inserted, skipped };
  });

  console.log(`Seeded ${accounts.length} demo accounts, ${sectors.length} sectors, and ${sites.length} sites. Added ${result.inserted} demo reports.`);
  if (result.skipped) console.log("Skipped the assigned demo report because Technician B already has an active mission.");
}

try {
  await seed();
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
