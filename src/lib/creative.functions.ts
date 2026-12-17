import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const makeImage = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ prompt: z.string().trim().min(1).max(4000) }).parse(input))
  .handler(async ({ data }): Promise<{ image: string; error: string }> => {
    const { generateImageStream, GatewayError } = await import("@lovable.dev/ai-gateway");
    try {
      const stream = await generateImageStream({
        model: "openai/gpt-image-2.5-sunburst",
        prompt: data.prompt,
        size: "1024x1024",
        output_format: "png",
      });
      let image = "";
      for await (const event of stream) {
        if ("type" in event && event.type === "image_generation.completed")
          image = `data:image/png;base64,${event.b64_json}`;
      }
      return {
        image,
        error: image ? "" : "No image was returned. Please try another description.",
      };
    } catch (error) {
      if (error instanceof GatewayError) {
        console.error("Image creation failed", error.code, error.ids);
        return {
          image: "",
          error:
            error.httpStatus === 402
              ? "AI credits are needed to create images. Please add credits before trying again."
              : "Image creation could not finish. Your description is still here; please try again later.",
        };
      }
      console.error("Image creation failed");
      return { image: "", error: "Image creation could not finish. Please try again later." };
    }
  });
