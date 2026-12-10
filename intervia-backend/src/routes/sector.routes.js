import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";

import { listSectors } from "../controllers/sector.controller.js";

const router = Router();

router.get("/", authenticate, listSectors);

export default router;
