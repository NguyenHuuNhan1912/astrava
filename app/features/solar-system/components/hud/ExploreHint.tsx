import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useIsTouch } from "~/hooks/use-is-touch";

export function ExploreHint() {
  const { t } = useTranslation();
  const touch = useIsTouch();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(timeout);
  }, []);
  return (
    <AnimatePresence>
      {visible && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0, transition: { delay: 1.2 } }}
          exit={{ opacity: 0 }}
          className="pointer-events-none text-center text-[11px] tracking-wide text-white/55"
        >
          {touch ? t("explore.hintTouch") : t("explore.hint")}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
