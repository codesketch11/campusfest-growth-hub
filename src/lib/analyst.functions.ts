import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { askModel } from "./analyst.server";

const Input = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).min(1).max(40),
  context: z.string().max(60000),
});

export const askAnalyst = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<{ text: string | null; source: "ai" | "unavailable" }> => {
    if (!process.env["LOVABLE_API_KEY"]) return { text: null, source: "unavailable" };
    try {
      return { text: await askModel(data.messages, data.context), source: "ai" };
    } catch (e) {
      console.error("analyst error", e);
      return { text: null, source: "unavailable" };
    }
  });
