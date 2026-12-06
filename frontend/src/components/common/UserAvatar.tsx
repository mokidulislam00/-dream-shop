import { useState } from "react";

import type { User } from "@/types/models";
import { cn } from "@/utils/cn";
import { avatarImage } from "@/utils/image";

const initialsOf = (fullName: string): string => {
  const words = fullName.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "?";
  }

  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";

  return `${first}${last}`.toUpperCase();
};

// The customer's photo, or their initials when there is none.
export function UserAvatar({
  user,
  size = 40,
  className,
  previewUrl,
}: {
  user: Pick<User, "fullName" | "avatar">;
  size?: number;
  className?: string;
  // A local preview shown while a new photo uploads
  previewUrl?: string;
}) {
  // Remember which URL failed, so a new photo gets a fresh try.
  const [failedSource, setFailedSource] = useState<string>();
  const source = previewUrl ?? user.avatar;
  const failed = failedSource === source;

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft font-semibold text-accent-deep",
        className
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {source && !failed ? (
        <img
          src={previewUrl ?? avatarImage(source, size * 2)}
          alt=""
          className="h-full w-full object-cover"
          onError={() => setFailedSource(source)}
        />
      ) : (
        <span aria-hidden="true">{initialsOf(user.fullName)}</span>
      )}
    </span>
  );
}
