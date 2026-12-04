"use client";
// HARNESS: mounts the doc's OrderSearch (webmcp: { annotations }) and DeleteOrder (webmcp: false)
// under the defaultWebMCPTools provider, to check which tools reach document.modelContext.
import { OrderSearch } from "../OrderSearch";
import { DeleteOrder } from "../DeleteOrder";

export default function EveryToolPage() {
  return (
    <main style={{ padding: 24 }}>
      <p data-testid="every-tool-ready">defaultWebMCPTools on</p>
      <OrderSearch />
      <DeleteOrder />
    </main>
  );
}
