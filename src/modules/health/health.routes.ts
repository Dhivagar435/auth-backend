import { Router } from "express";
import { AppDataSource } from "../../config/data-source";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    await AppDataSource.query("SELECT 1");
    res.status(200).json({ status: "ok", db: "up", uptime: process.uptime() });
  } catch {
    res.status(503).json({ status: "error", db: "down" });
  }
});

export default router;