import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/contexts/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { reviewService } from "@/services/review.service";

// Can the signed-in customer review this product? (Only after delivery,
// and only once.) Guests are not asked.
export function useReviewEligibility(productId: string) {
  const { isAuthenticated } = useAuth();

  return useQuery({
    queryKey: queryKeys.reviews.eligibility(productId),
    queryFn: () => reviewService.eligibility(productId),
    enabled: isAuthenticated,
  });
}

// Post a review (customers) or delete one (administrators). Reviews
// cannot be edited, and customers cannot delete their own.
export function useReviewMutations(productId: string) {
  const queryClient = useQueryClient();

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: queryKeys.reviews.product(productId),
    });

  const create = useMutation({
    mutationFn: (input: { rating: number; comment: string }) =>
      reviewService.create({ productId, ...input }),
    onSuccess: async () => {
      await refresh();
      toast.success("Thanks, your review has been posted");
    },
  });

  const remove = useMutation({
    mutationFn: (reviewId: string) => reviewService.remove(reviewId),
    onSuccess: async () => {
      await refresh();
      toast.success("The review has been deleted");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not delete the review");
    },
  });

  return { create, remove };
}
