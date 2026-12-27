import { useEffect, useRef, useState } from "react";

export function useProfileNameSheet(initiallyOpen = false) {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const awaitingDismissal = useRef(initiallyOpen);
  const mounted = useRef(true);
  const resolveDismissal = useRef<(() => void) | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      // An external navigation must not leave the saved profile waiting for a removed sheet.
      resolveDismissal.current?.();
      resolveDismissal.current = null;
    };
  }, []);

  const onOpenChange = (open: boolean) => {
    if (open) {
      if (awaitingDismissal.current) return;
      awaitingDismissal.current = true;
    }
    setIsOpen(open);
  };

  const onDismissed = () => {
    awaitingDismissal.current = false;
    resolveDismissal.current?.();
    resolveDismissal.current = null;
  };

  const closeAndWait = () => {
    if (!mounted.current || !awaitingDismissal.current) return Promise.resolve();
    return new Promise<void>((resolve) => {
      resolveDismissal.current = resolve;
      setIsOpen(false);
    });
  };

  return { isOpen, onOpenChange, onDismissed, closeAndWait };
}
