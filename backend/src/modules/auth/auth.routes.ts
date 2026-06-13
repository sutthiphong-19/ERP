import { Router } from "express";
import { login, me, registerAdmin } from "./auth.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const router = Router();

router.post("/login", login);

// ใช้สร้าง admin เริ่มต้น
router.post("/register-admin", registerAdmin);

router.get("/me", authMiddleware, me);

export default router;