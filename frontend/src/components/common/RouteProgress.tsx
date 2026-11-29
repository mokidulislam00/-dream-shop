import { useNavigation } from "react-router-dom";

import { cn } from "@/utils/cn";

// A thin bar at the top of the screen while the next page loads.
// It waits a moment before showing, so quick navigations don't flash.
export function RouteProgress() {
  const navigation = useNavigation();
  const active = navigation.state !== "idle";

  return (
    <div
      aria-hidden="true"
      className={cn("route-progress", active && "route-progress-on")}
    >
      <i />
    </div>
  );
}
