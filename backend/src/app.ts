import express from "express";
import authRoutes from "./routes/auth.routes";
import eventRoutes from "./routes/event.routes";
import { errorHandler } from "./middleware/error-handler";

const app = express();

app.use(express.json());
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use(errorHandler);

export default app;
