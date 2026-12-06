import { useEffect, useState, type ChangeEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { UserAvatar } from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/contexts/AuthContext";
import { userService } from "@/services/user.service";
import { getErrorMessage } from "@/utils/errors";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

// Choose, preview and upload a profile photo, or remove the current one.
export function AvatarUploader() {
  const { user, setUser } = useAuth();
  const [preview, setPreview] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const [confirmRemove, setConfirmRemove] = useState(false);

  // Free the temporary preview URL when it changes or on unmount.
  useEffect(
    () => () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    },
    [preview]
  );

  const upload = useMutation({
    mutationFn: (file: File) => userService.uploadAvatar(file),
    onSuccess: (updated) => {
      setUser(updated);
      setPreview(undefined);
      toast.success("Your profile photo has been updated");
    },
    onError: (error) => {
      setPreview(undefined);
      setProblem(getErrorMessage(error));
    },
  });

  const remove = useMutation({
    mutationFn: () => userService.removeAvatar(),
    onSuccess: (updated) => {
      setUser(updated);
      setConfirmRemove(false);
      toast.success("Your profile photo has been removed");
    },
    onError: (error) => {
      setConfirmRemove(false);
      toast.error(getErrorMessage(error));
    },
  });

  if (!user) {
    return null;
  }

  const handleSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setProblem("Please choose a JPG, PNG or WebP image.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setProblem("The photo must be 2 MB or smaller.");
      return;
    }

    setProblem(undefined);
    setPreview(URL.createObjectURL(file));
    upload.mutate(file);
  };

  const busy = upload.isPending || remove.isPending;

  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <UserAvatar user={user} size={96} previewUrl={preview} />
        {upload.isPending ? (
          <span
            role="status"
            className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/45 text-paper"
          >
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            <span className="sr-only">Uploading photo</span>
          </span>
        ) : null}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap gap-3">
          <label
            className={`inline-flex h-11 items-center gap-2 rounded border border-ink/25 bg-surface px-4 text-sm font-semibold focus-within:outline focus-within:outline-2 focus-within:outline-accent ${
              busy ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-ink"
            }`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            {user.avatar ? "Change photo" : "Upload photo"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={handleSelect}
            />
          </label>

          {user.avatar ? (
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => setConfirmRemove(true)}
            >
              Remove
            </Button>
          ) : null}
        </div>

        <p className="mt-2 text-sm text-muted">
          JPG, PNG or WebP, up to 2 MB. A square photo with your face in the
          middle works best.
        </p>

        {problem ? (
          <p role="alert" className="mt-2 text-sm text-danger">
            {problem}
          </p>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remove your profile photo?"
        description="Your initials will be shown instead."
        confirmLabel="Remove photo"
        loading={remove.isPending}
        onClose={() => setConfirmRemove(false)}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}
