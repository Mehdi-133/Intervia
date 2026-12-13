import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import sectorRoutes from "./routes/sector.routes.js";
import statisticsRoutes from "./routes/statistics.routes.js";
import siteRoutes from "./routes/site.routes.js";
import technicianRoutes from "./routes/technician.routes.js";
import interventionRoutes from "./routes/intervention.routes.js";
import { notFound } from "./middlewares/not-found.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientOrigin }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "intervia-backend",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/secteurs", sectorRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/statistiques", statisticsRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicianRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
