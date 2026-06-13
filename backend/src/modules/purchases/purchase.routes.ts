import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";
import {
  createPurchase,
  createVendor,
  createVendorPayment,
  listPurchases,
  listVendors,
  updateVendor,
} from "./purchase.controller";

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware(["ADMIN"]));

router.get("/vendors", listVendors);
router.post("/vendors", createVendor);
router.put("/vendors/:id", updateVendor);

router.get("/", listPurchases);
router.post("/", createPurchase);
router.post("/payments", createVendorPayment);

export default router;
