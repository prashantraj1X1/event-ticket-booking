import { Router } from "express";
import { eventController } from "../controllers/event.controller";
import { authenticate, requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, eventController.listUpcoming);
router.get("/search", authenticate, eventController.search);
router.get("/:id", eventController.getById);
router.post("/", authenticate, requireAdmin, eventController.create);
router.post(
  "/:id/add-seats",
  authenticate,
  requireAdmin,
  eventController.addSeats,
);
router.post("/:id/book", authenticate, eventController.book);
router.put("/:id", authenticate, requireAdmin, eventController.update);
router.delete("/:id", authenticate, requireAdmin, eventController.delete);

export default router;
