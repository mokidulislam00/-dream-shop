import { api, cleanParams } from "./api";
import type {
  MessageResponse,
  ReviewEligibility,
  ReviewEligibilityResponse,
  ReviewListResponse,
  ReviewResponse,
} from "@/types/api";
import type { Review } from "@/types/models";

export interface ReviewListParams {
  page?: number;
  limit?: number;
}

export interface CreateReviewInput {
  productId: string;
  rating: number;
  comment: string;
}

export const reviewService = {
  async listForProduct(
    productId: string,
    params: ReviewListParams = {}
  ): Promise<ReviewListResponse> {
    const { data } = await api.get<ReviewListResponse>(
      `/reviews/product/${productId}`,
      { params: cleanParams(params) }
    );
    return data;
  },

  async create(input: CreateReviewInput): Promise<Review> {
    const { data } = await api.post<ReviewResponse>("/reviews", input);
    return data.review;
  },

  // Whether the signed-in customer may review this product.
  async eligibility(productId: string): Promise<ReviewEligibility> {
    const { data } = await api.get<ReviewEligibilityResponse>(
      `/reviews/product/${productId}/eligibility`
    );
    return data.eligibility;
  },

  // Administrators only: customers cannot edit or delete their reviews.
  async remove(reviewId: string): Promise<string> {
    const { data } = await api.delete<MessageResponse>(
      `/reviews/${reviewId}`
    );
    return data.message;
  },
};
