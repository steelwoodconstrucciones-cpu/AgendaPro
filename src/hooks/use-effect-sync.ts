import { useEffect } from "react";

/** Run effect each time `trigger` becomes truthy (e.g. dialog opens). */
export function useEffectSync(trigger: boolean, fn: () => void) {
  useEffect(() => {
    if (trigger) fn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);
}
