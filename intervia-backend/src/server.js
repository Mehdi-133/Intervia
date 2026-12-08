import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import app from "./app.js";

export async function startup() {
  try {
    await connectDatabase();

    const server = app.listen(env.port, () => {
      console.log(`Intervia running on port ${env.port}`);
    });
  } catch (error) {
    console.error("sratup failed: check database configuration.");
    process.exit(1);
  }
}

startup();
