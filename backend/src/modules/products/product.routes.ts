import { Router } from "express";

import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
} from "./product.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/", listProducts);
router.post("/", roleMiddleware(["ADMIN"]), createProduct);
router.put("/:id", roleMiddleware(["ADMIN"]), updateProduct);
router.delete("/:id", roleMiddleware(["ADMIN"]), deleteProduct);

export default router;
