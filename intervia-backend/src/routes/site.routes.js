import { Router } from "express";
import { createSiteController, getSiteController, listSites, updateSiteController } from "../controllers/site.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeRoles } from "../middlewares/role.middleware.js";

const router = Router();
const authorizeClient = authorizeRoles("client");

router.get("/", authenticate, authorizeClient, listSites);
router.post("/", authenticate, authorizeClient, createSiteController);

router.get("/:id", authenticate, authorizeClient, getSiteController);
router.patch("/:id", authenticate, authorizeClient, updateSiteController);

export default router;
