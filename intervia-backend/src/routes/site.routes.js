import { Router } from "express";
import { listSites } from "../controllers/site.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();

router.get("/", authenticate, authorizeRoles("client"), listSites);

export default router;
