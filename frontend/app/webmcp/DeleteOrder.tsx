import { useFrontendTool } from "@copilotkit/react-core/v2";
import { z } from "zod";

export function DeleteOrder() {
  useFrontendTool({
    name: "deleteOrder",
    description: "Delete one of the signed-in user's orders",
    parameters: z.object({ orderId: z.string() }),
    handler: async ({ orderId }) => {
      await deleteOrder(orderId);
      return "Deleted";
    },
    webmcp: false,
  });

  return null;
}

// HARNESS: deleteOrder is called above but never defined on the page. Fake: logs only.
async function deleteOrder(orderId: string) {
  console.log("deleteOrder", orderId);
}
