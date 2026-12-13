import { Router } from "express";
import { eventController } from "../controllers/event.controller";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", eventController.listUpcoming);
router.get("/search", eventController.search);
router.get("/:id", eventController.getById);
router.post("/", authenticate, requireAdmin, eventController.create);
router.put("/:id", authenticate, requireAdmin, eventController.update);
router.delete("/:id", authenticate, requireAdmin, eventController.delete);

export default router;
