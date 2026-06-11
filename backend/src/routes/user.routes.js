import { Router } from "express";
import { loginUser, logoutUser, refreshAccessToken, registerUser } from "../controllers/user.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

router.route("/register").post(registerUser);
router.route("/login").post(loginUser);
router.route("/refreshToken").post(refreshAccessToken);

// secured routes
router.route("/logout").post(verifyJWT, logoutUser);

export default router;