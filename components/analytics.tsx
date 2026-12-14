"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

/** Counts page views without the part of the address that holds a visitor's chat question. */
export function Analytics() {
  return (
    <VercelAnalytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        url.searchParams.delete("q");
        return { ...event, url: url.toString() };
      }}
    />
  );
}
