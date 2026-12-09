import { Router } from "express";
import {
  loginController,
  meController,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/login", loginController);
router.get("/me", authenticate, meController);

export default router;
