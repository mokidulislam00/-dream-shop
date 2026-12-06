
import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import validate from "../middleware/validate";
import upload, {
  validateImageSignatures,
} from "../middleware/upload.middleware";

import {
  getProfile,
  updateProfile,
  changePassword,
  uploadAvatar,
  removeAvatar,
} from "../controllers/user.controller";

import {
  updateProfileSchema,
  changePasswordSchema,
} from "../utils/user.validation";

const router = Router();

// All user routes require authentication
router.use(authenticate);

// Get own profile
router.get("/profile", getProfile);

// Update own profile
router.patch(
  "/profile",
  validate(updateProfileSchema),
  updateProfile
);

// Change own password
router.patch(
  "/change-password",
  validate(changePasswordSchema),
  changePassword
);

// Upload or replace own profile photo (one image, max 2 MB)
router.post(
  "/avatar",
  upload.array("avatar", 1),
  validateImageSignatures,
  uploadAvatar
);

// Remove own profile photo
router.delete("/avatar", removeAvatar);

export default router;
