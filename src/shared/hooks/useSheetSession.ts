import { useState } from "react";

export function useSheetSession<T extends object>() {
  const [session, setSession] = useState<T & { key: number; isOpen: boolean }>();
  const open = (payload: T) =>
    setSession((current) => ({ ...payload, key: (current?.key ?? 0) + 1, isOpen: true }));
  const onOpenChange = (isOpen: boolean) =>
    setSession((current) =>
      current && current.key === session?.key ? { ...current, isOpen } : current
    );
  return { session, open, onOpenChange };
}
