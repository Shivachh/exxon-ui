import { useBlocker } from "react-router-dom";

export function useNavigationBlocker(shouldBlock: boolean) {
  return useBlocker(({ currentLocation, nextLocation }) => {
    return shouldBlock && currentLocation.pathname !== nextLocation.pathname;
  });
}
