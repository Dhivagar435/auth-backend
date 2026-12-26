import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import healthRoutes from "./modules/health/health.routes";
import { ForbiddenError } from "./common/errors/AppError";
import {
  notFoundHandler,
  errorHandler,
} from "./common/middlewares/error.middleware";
import authRoutes from "./modules/auth/routes/auth.routes";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || env.ALLOWED_ORIGINS.includes(origin))
        return cb(null, true);
      cb(new ForbiddenError("Not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("I'm working bro");
});
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/health", healthRoutes);
app.use("/v1/auth", authRoutes); 
app.use(notFoundHandler);
app.use(errorHandler);
