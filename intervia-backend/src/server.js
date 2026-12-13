import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import app from "./app.js";
import Intervention from "./models/intervention.model.js";

export async function startup() {
  try {
    await connectDatabase();
    await Intervention.createIndexes();

    const server = app.listen(env.port, () => {
      console.log(`Intervia running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

startup();
