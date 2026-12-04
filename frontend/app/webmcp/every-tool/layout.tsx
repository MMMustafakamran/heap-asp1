"use client";
// HARNESS: the doc's "Expose every tool" layout.tsx snippet (2026-12-04 doc change), given as a bare
// JSX fragment; wrapped in a route layout here so it does not change the provider of every other page.
import { CopilotKitProvider } from "@copilotkit/react-core/v2";

export default function EveryToolLayout({ children }: { children: React.ReactNode }) {
  return (
<CopilotKitProvider runtimeUrl="/api/copilotkit" defaultWebMCPTools>
  {children}
</CopilotKitProvider>
  );
}
