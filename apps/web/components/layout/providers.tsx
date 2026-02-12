"use client";

import type { PropsWithChildren } from "react";

import { ReactQueryProvider } from "@/lib/react-query-provider";

export function Providers({ children }: PropsWithChildren) {
  return <ReactQueryProvider>{children}</ReactQueryProvider>;
}
