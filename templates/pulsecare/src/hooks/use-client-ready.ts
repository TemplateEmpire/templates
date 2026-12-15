"use client";

import { useEffect, useState } from "react";

export function useClientReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: mount Recharts after hydration to avoid SSR container warnings.
    setReady(true);
  }, []);

  return ready;
}
