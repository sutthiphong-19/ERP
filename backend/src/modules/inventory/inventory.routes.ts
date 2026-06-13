import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import {
  createInventoryTransaction,
  listInventoryTransactions,
} from "./inventory.controller";

const router = Router();

router.use(authMiddleware);

router.get("/", listInventoryTransactions);
router.post("/", roleMiddleware(["ADMIN", "EMPLOYEE"]), createInventoryTransaction);

export default router;
