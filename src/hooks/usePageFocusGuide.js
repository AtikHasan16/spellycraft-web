import { useCallback, useEffect, useRef, useState } from "react";
import {
  hasSeenPageFocusGuide,
  markPageFocusGuideSeen,
} from "../utils/focusGuideStorage";

export function usePageFocusGuide(pageKey, userId, canAutoOpen = true) {
  const guideButtonRef = useRef(null);
  const [guideOpen, setGuideOpen] = useState(
    () => Boolean(canAutoOpen) && !hasSeenPageFocusGuide(pageKey, userId),
  );

  useEffect(() => {
    if (!canAutoOpen) return;
    setGuideOpen(!hasSeenPageFocusGuide(pageKey, userId));
  }, [pageKey, userId, canAutoOpen]);

  const openGuide = useCallback(() => setGuideOpen(true), []);

  const closeGuide = useCallback(() => {
    markPageFocusGuideSeen(pageKey, userId);
    setGuideOpen(false);
  }, [pageKey, userId]);

  return { guideOpen, openGuide, closeGuide, guideButtonRef };
}
