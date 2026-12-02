
import { Router } from "express";

import {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getReviewEligibility,
} from "../controllers/review.controller";

import {
  authenticate,
  requireAdmin,
} from "../middleware/auth.middleware";
import validate from "../middleware/validate";

import { createReviewSchema } from "../utils/review.validation";

const router = Router();

// Public: Get reviews for a product
router.get(
  "/product/:productId",
  getProductReviews
);

// Authenticated: can this customer review the product?
router.get(
  "/product/:productId/eligibility",
  authenticate,
  getReviewEligibility
);

// Authenticated: Create a review (only after the product was delivered)
router.post(
  "/",
  authenticate,
  validate(createReviewSchema),
  createReview
);

// Reviews cannot be edited once posted (responds with 403)
router.patch(
  "/:reviewId",
  authenticate,
  updateReview
);

// Admin only: remove a review (moderation)
router.delete(
  "/:reviewId",
  authenticate,
  requireAdmin,
  deleteReview
);

export default router;
