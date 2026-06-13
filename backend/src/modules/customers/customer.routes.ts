import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { listCustomers } from "./customer.controller";

const router = Router();

router.use(authMiddleware);

router.get("/", listCustomers);

export default router;
