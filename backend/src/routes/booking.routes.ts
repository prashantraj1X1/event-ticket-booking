import { Router } from "express";
import { bookingController } from "../controllers/booking.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/me", authenticate, bookingController.listForUser);
router.post("/:id/cancel", authenticate, bookingController.cancel);

export default router;
