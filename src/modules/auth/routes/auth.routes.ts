import { Router } from "express";
import { container } from "../../../config/di-container";
import { AuthController } from "../controller/auth.controller";
import { authenticate } from "../../../common/middlewares/auth.middleware";
import { validate } from "../../../common/middlewares/validate.middleware";
import { registerSchema, loginSchema } from "../schema/auth.schema";
import { rateLimit } from "../../../common/middlewares/rate-limit.middleware";

const router = Router();
const controller = container.resolve(AuthController);
const loginIpLimit = rateLimit({ prefix: "login-ip", limit: 20, windowSec: 900 });
const loginLimit = rateLimit({
    prefix: "login",
    limit: 5,
    windowSec: 900,
    key: (req) => `${req.ip}:${req.body.email}`,
});
const registerLimit = rateLimit({ prefix: "register", limit: 5, windowSec: 3600 });
router.post("/register", registerLimit, validate(registerSchema), controller.register);
router.post("/login", loginIpLimit, validate(loginSchema), loginLimit, controller.login);
router.post("/refresh", controller.refresh);
router.post("/logout", controller.logout);
router.post("/logout-all", authenticate, controller.logoutAll);
router.get("/me", authenticate, controller.me);

export default router;
