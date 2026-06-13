import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  getEmployeeById,
  listEmployees,
  updateEmployee,
} from "./employee.controller";

import { authMiddleware } from "../../middlewares/auth.middleware";
import { roleMiddleware } from "../../middlewares/role.middleware";

const router = Router();

router.use(authMiddleware);

router.get("/", listEmployees);
router.get("/:id", getEmployeeById);

router.post("/", roleMiddleware(["ADMIN"]), createEmployee);
router.put("/:id", roleMiddleware(["ADMIN"]), updateEmployee);
router.delete("/:id", roleMiddleware(["ADMIN"]), deleteEmployee);

export default router;