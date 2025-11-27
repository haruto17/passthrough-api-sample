import { serveDir } from "@std/http";
import { GoogleGenAI } from "@google/genai";

Deno.serve(async (req) => {
  const pathname = new URL(req.url).pathname;
  const ai = new GoogleGenAI({
    apiKey: Deno.env.get("GENAI_API_KEY")!,
  });

  if (req.method === "POST" && pathname === "/search") {
    const reqJson = await req.json();
    const imageData = reqJson["image"];

    if (imageData === null) {
      return new Response("No image provided", { status: 400 });
    }

    const contents = [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageData,
        },
      },
      {
        text:
          "この画像に写っているものについて日本語で端的に説明してください。複数の物体が写っている場合は、一番大きく写っているものについて説明してください。",
      },
    ];
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
    });

    return new Response(response.text);
  }

  return serveDir(req, {
    fsRoot: "public",
    urlRoot: "",
    showDirListing: true,
    enableCors: true,
  });
});
