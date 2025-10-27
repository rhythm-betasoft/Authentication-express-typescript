import { Router } from "express";
import UserController from "../controllers/userController";
import { authMiddleware } from "../middlewares/authMiddleware";
const router = Router();
router.get("/", UserController.allUsers)
router.post("/register", UserController.register)
router.post("/login", UserController.login)
router.get("/profile", authMiddleware, UserController.profile);
export default router;
