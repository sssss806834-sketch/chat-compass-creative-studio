import type { GeminiChatMessage } from "@lovable.dev/ai-gateway";
import { z } from "zod";
export const photoSchema = z
  .string()
  .max(6_000_000)
  .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/);
export const visionInputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(20000),
        image: photoSchema.optional(),
      }),
    )
    .min(1)
    .max(40),
});
export function visionMessages(input: z.infer<typeof visionInputSchema>): GeminiChatMessage[] {
  return [
    {
      role: "system",
      content:
        "You are Saqib.ai. Look carefully at supplied photos and answer the user's question accurately. Do not invent details you cannot see. Match the user's language, including Hindi and Hinglish. If the photo is unclear, say so.",
    },
    ...input.messages.map((m): GeminiChatMessage =>
      m.image
        ? {
            role: m.role,
            content: [
              { type: "text", text: m.content },
              { type: "image_url", image_url: { url: m.image } },
            ],
          }
        : { role: m.role, content: m.content },
    ),
  ];
}
