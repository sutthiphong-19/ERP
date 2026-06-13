import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import { createSale, listSales } from "./sale.controller";

const router = Router();

router.use(authMiddleware);

router.get("/", listSales);
router.post("/", roleMiddleware(["ADMIN"]), createSale);

export default router;
