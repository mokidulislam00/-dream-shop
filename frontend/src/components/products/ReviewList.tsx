import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { BadgeCheck, MessageSquareText } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Rating } from "@/components/products/Rating";
import { ReviewForm } from "@/components/products/ReviewForm";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { useProductReviews } from "@/hooks/useCatalog";
import { useReviewEligibility, useReviewMutations } from "@/hooks/useReviews";
import type { Review } from "@/types/models";
import { ApiError } from "@/utils/errors";
import { formatDate } from "@/utils/format";

const PAGE_SIZE = 5;

export function ReviewList({ productId }: { productId: string }) {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [writing, setWriting] = useState(false);
  const [deleting, setDeleting] = useState<Review | null>(null);

  const { data, isPending, isError, error, refetch } = useProductReviews(
    productId,
    { page, limit: PAGE_SIZE }
  );
  const eligibility = useReviewEligibility(productId);
  const { create, remove } = useReviewMutations(productId);

  const canReview = eligibility.data?.canReview ?? false;

  // What the customer needs to know about reviewing this product.
  const reviewNote = !isAuthenticated ? (
    <p className="mt-3 text-sm text-muted">
      Customers who have received this product can review it.{" "}
      <Link
        to="/login"
        state={{ from: location.pathname }}
        className="font-medium text-accent hover:underline"
      >
        Sign in
      </Link>{" "}
      to continue.
    </p>
  ) : eligibility.isPending || isAdmin ? null : eligibility.data?.hasReviewed ? (
    <p className="mt-3 text-sm text-muted">
      You have reviewed this product. Thank you! Reviews can&rsquo;t be changed
      once they are posted.
    </p>
  ) : eligibility.data && !eligibility.data.hasPurchased ? (
    <p className="mt-3 text-sm text-muted">
      You can review this product after it has been delivered to you.
    </p>
  ) : null;

  return (
    <section aria-labelledby="reviews-heading" className="border-t border-line pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="reviews-heading" className="text-section">
          Customer reviews
        </h2>
        {canReview && !writing ? (
          <Button variant="secondary" onClick={() => setWriting(true)}>
            Write a review
          </Button>
        ) : null}
      </div>

      {reviewNote}

      {writing && canReview ? (
        <div className="mt-6 max-w-xl rounded border border-line bg-surface p-5">
          <p className="mb-4 text-sm text-muted">
            Please check your review before posting. It can&rsquo;t be edited
            or deleted afterwards.
          </p>
          <ReviewForm
            submitLabel="Post review"
            onCancel={() => setWriting(false)}
            onSubmit={async (values) => {
              try {
                await create.mutateAsync(values);
                setWriting(false);
                setPage(1);
              } catch (submitError) {
                if (submitError instanceof ApiError && submitError.status === 409) {
                  throw new Error("You have already reviewed this product.");
                }

                throw submitError;
              }
            }}
          />
        </div>
      ) : null}

      {isPending ? (
        <div className="mt-6 space-y-6">
          {Array.from({ length: 2 }, (_, index) => (
            <div key={index}>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="mt-3 h-4 w-full max-w-lg" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Reviews couldn't be loaded"
          error={error}
          onRetry={() => void refetch()}
        />
      ) : data.totalReviews === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews yet"
          description="Reviews from customers who received this product will appear here."
        />
      ) : (
        <>
          <div className="mt-4 flex items-center gap-3">
            <Rating value={data.averageRating} />
            <p className="text-sm text-muted">
              {data.averageRating.toFixed(1)} average from {data.totalReviews}{" "}
              {data.totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>

          <ul className="mt-6 divide-y divide-line">
            {data.reviews.map((review) => {
              const mine = Boolean(user) && review.user?._id === user?.id;

              return (
                <li key={review._id} className="py-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Rating value={review.rating} />
                    <span className="text-sm font-medium">
                      {review.user?.fullName ?? "Customer"}
                      {mine ? " (you)" : ""}
                    </span>
                    {review.isVerifiedPurchase ? (
                      <span className="inline-flex items-center gap-1 text-xs text-moss">
                        <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                        Verified purchase
                      </span>
                    ) : null}
                    <time className="text-xs text-muted" dateTime={review.createdAt}>
                      {formatDate(review.createdAt)}
                    </time>
                  </div>
                  <p className="mt-2 max-w-2xl whitespace-pre-line text-ink/90">
                    {review.comment}
                  </p>
                  {isAdmin ? (
                    <button
                      type="button"
                      className="mt-3 text-sm font-medium text-danger hover:underline"
                      onClick={() => setDeleting(review)}
                    >
                      Delete review
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <div className="mt-6">
            <Pagination
              page={data.pagination.currentPage}
              totalPages={data.pagination.totalPages}
              onChange={setPage}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this review?"
        description="As an administrator you can remove a review. This can't be undone."
        confirmLabel="Delete review"
        loading={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            remove.mutate(deleting._id, {
              onSuccess: () => setDeleting(null),
              onError: () => setDeleting(null),
            });
          }
        }}
      />
    </section>
  );
}
