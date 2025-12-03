// import { createClient } from "@deepgram/sdk";
// import { inngest } from "./client";
// import axios from "axios";
// import { generateImageScript } from "../app/AiModel";
// import { ConvexHttpClient } from "convex/browser";
// import { api } from "../convex/_generated/api";

// const ImagePromptScript = `Generate Image prompt of {style} style with all detils for each scene for 30 seconds video : script: {script}
// - Just Give specifing image prompt depends on the story line
// - do not give camera angle image prompt
// - Follow the following schema and return JSON data (Max 4-5 Images)
// - [
//     {
//        imagePrompt:'',
//        sceneContent:'<Script Content>'
//     }
// ]`

// export const helloWorld = inngest.createFunction(
//     { id: "hello-world" },
//     { event: "test/hello.world" },
//     async ({ event, step }) => {
//         await step.sleep("wait-a-moment", "1s");
//         return { message: `Hello ${event.data.email}!` };
//     },
// );

// const BASE_URL = 'https://aigurulab.tech';
// export const GenerateVideoData = inngest.createFunction(
//     { id: 'generate-video-data' },
//     { event: 'generate-video-data' },
//     async ({ event, step }) => {

//         const { script, topic, caption, videoStyle, voice, recordId } = event?.data;
//         const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL)

//         //Generate Audio File MP3
//         const GenerateAudioFile = await step.run(
//             "GenerateAudioFile",
//             async () => {
//                 const result = await axios.post(BASE_URL + '/api/text-to-speech',
//                     {
//                         input: script,
//                         voice: voice
//                     },
//                     {
//                         headers: {
//                             'x-api-key': process.env.NEXT_PUBLIC_VOICE_KEY, // Your API Key
//                             'Content-Type': 'application/json', // Content Type
//                         },
//                     })
//                 console.log(result.data.audio) //Output Result: Audio Mp3 Url

//                 return result.data.audio;
//             }
//         )

//         //Generate Caption
//         const GenerateCaptions = await step.run(
//             "generateCaptions",
//             async () => {
//                 const deepgram = createClient(process.env.NEXT_PUBLIC_DEEPGRAM_API_KEY);

//                 const { result, error } = await deepgram.listen.prerecorded.transcribeUrl(
//                     {
//                         url: GenerateAudioFile,
//                     },
//                     // STEP 3: Configure Deepgram options for audio analysis
//                     {
//                         model: "nova-3",
//                         smart_format: true,
//                     }
//                 );
//                 return result.results?.channels[0]?.alternatives[0]?.words;
//             }
//         )

//         //Generate Image Prompt from Script
//         const GenerateImagePrompts = await step.run(
//             "generateImagePrompt",
//             async () => {
//                 const FINAL_PROMPT = ImagePromptScript
//                     .replace('{style}', videoStyle)
//                     .replace('{script}', script);

//                 // FIX: pass the prompt as an argument
//                 const result = await generateImageScript.sendMessage([
//                     { text: FINAL_PROMPT }
//                 ]);

//                 // Parse model response safely
//                 const responseText = result.response.text();
//                 let resp;
//                 try {
//                     resp = JSON.parse(responseText);
//                 } catch (error) {
//                     console.error("Invalid JSON from model:", responseText);
//                     throw new Error("Model returned invalid JSON.");
//                 }

//                 return resp;
//             }
//         );

//         //Generate Image using AI
//         const GenerateImages = await step.run(
//             "generateIMages",
//             async () => {
//                 let images = [];
//                 images = await Promise.all(
//                     GenerateImagePrompts.map(async (element) => {
//                         const result = await axios.post(BASE_URL + '/api/generate-image',
//                             {
//                                 width: 1024,
//                                 height: 1024,
//                                 input: element?.imagePrompt,
//                                 model: 'sdxl',//'flux'
//                                 aspectRatio: "1:1"//Applicable to Flux model only
//                             },
//                             {
//                                 headers: {
//                                     'x-api-key': process.env.NEXT_PUBLIC_VOICE_KEY, // Your API Key
//                                     'Content-Type': 'application/json', // Content Type
//                                 },
//                             })
//                         console.log(result.data.image) //Output Result: Base 64 Image
//                         return result.data.image
//                     })
//                 )
//                 return images;
//             }
//         )

//         //Save all Data to DB
//         const updateDB = await step.run("UpdateDB", async () => {
//             const result = await convex.mutation(api.videoData.UpdateVideoRecord, {
//                 recordId: recordId,
//                 audioUrl: GenerateAudioFile,
//                 captionJson: GenerateCaptions,
//                 images: GenerateImages,
//             });

//             console.log("✅ Updated record:", result);
//             return result;
//         });


//         return 'Executed Successfully'

//     }
// )


// inngest/functions.js
import { createClient as createDeepgramClient } from "@deepgram/sdk";
import { inngest } from "./client"; // keep your existing inngest client import
import axios from "axios";
import { generateImageScript } from "../app/AiModel"; // keep as-is
// import { ConvexHttpClient } from "convex/server"; // server HTTP client for Convex
import { api } from "../convex/_generated/api";
import { ConvexHttpClient } from "convex/server";


const ImagePromptScript = `Generate Image prompt of {style} style with all detils for each scene for 30 seconds video : script: {script}
- Just Give specifing image prompt depends on the story line
- do not give camera angle image prompt
- Follow the following schema and return JSON data (Max 4-5 Images)
- [
    {
       imagePrompt:'',
       sceneContent:'<Script Content>'
    }
]`;

// Use SERVER_BASE_URL for server-to-server calls (set this in Vercel)
const SERVER_BASE_URL = process.env.SERVER_BASE_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
const VOICE_KEY = process.env.VOICE_KEY;
const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
const CONVEX_URL = process.env.CONVEX_URL || process.env.NEXT_PUBLIC_CONVEX_URL;

// Validate required envs early (good diagnostics)
function assertEnv(name, value) {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}
assertEnv("VOICE_KEY", VOICE_KEY);
assertEnv("DEEPGRAM_API_KEY", DEEPGRAM_API_KEY);
assertEnv("CONVEX_URL", CONVEX_URL);
assertEnv("SERVER_BASE_URL", SERVER_BASE_URL);

export const GenerateVideoData = inngest.createFunction(
  { id: "generate-video-data" },
  { event: "generate-video-data" },
  async ({ event, step }) => {
    // Destructure and validate input
    const { script, topic, caption, videoStyle, voice, recordId } = event?.data || {};
    if (!script || !recordId) {
      throw new Error("Missing required fields: script and recordId are required.");
    }

    // Convex client (server)
    const convex = new ConvexHttpClient(CONVEX_URL);

    // 1) Generate audio file via internal API (server => server)
    const GenerateAudioFile = await step.run("GenerateAudioFile", async () => {
      try {
        const res = await axios.post(
          `${SERVER_BASE_URL}/api/text-to-speech`,
          { input: script, voice },
          {
            headers: {
              "x-api-key": VOICE_KEY,
              "Content-Type": "application/json",
            },
            timeout: 120000,
          }
        );
        if (!res?.data?.audio) {
          throw new Error("Text-to-speech returned no audio URL");
        }
        return res.data.audio;
      } catch (err) {
        console.error("Text-to-speech error:", err?.response?.data || err.message || err);
        throw new Error("Failed to generate audio file: " + (err?.message || "unknown"));
      }
    });

    // 2) Generate captions using Deepgram (transcribe the audio URL)
    const GenerateCaptions = await step.run("generateCaptions", async () => {
      try {
        const deepgram = createDeepgramClient(DEEPGRAM_API_KEY);

        const { result } = await deepgram.listen.prerecorded.transcribeUrl(
          { url: GenerateAudioFile },
          { model: "nova-3", smart_format: true }
        );

        return result?.results?.channels?.[0]?.alternatives?.[0]?.words || [];
      } catch (err) {
        console.error("Deepgram transcription error:", err?.response?.data || err.message || err);
        // Do not fatal the whole flow for transcription failure — return empty captions
        return [];
      }
    });

    // 3) Generate image prompts from the script using your model
    const GenerateImagePrompts = await step.run("generateImagePrompt", async () => {
      try {
        const FINAL_PROMPT = ImagePromptScript.replace("{style}", videoStyle || "Cinematic").replace("{script}", script);

        const result = await generateImageScript.sendMessage([{ text: FINAL_PROMPT }]);

        // result.response.text() might be a Promise — await it
        const raw = await result.response.text();
        if (!raw) {
          throw new Error("AI model returned empty response text");
        }

        // Some models return text plus explanation. Try to extract JSON array inside.
        // Remove leading/trailing text before/after the first JSON array/object.
        const extractJSON = (text) => {
          const firstBracket = text.indexOf("[");
          const lastBracket = text.lastIndexOf("]");
          if (firstBracket !== -1 && lastBracket !== -1 && lastBracket > firstBracket) {
            return text.slice(firstBracket, lastBracket + 1);
          }
          // fallback: try to find an object
          const fObj = text.indexOf("{");
          const lObj = text.lastIndexOf("}");
          if (fObj !== -1 && lObj !== -1 && lObj > fObj) {
            return text.slice(fObj, lObj + 1);
          }
          return text;
        };

        const candidate = extractJSON(raw);
        let parsed;
        try {
          parsed = JSON.parse(candidate);
        } catch (err) {
          console.error("Failed to parse AI JSON. Raw:", raw);
          throw new Error("AI model returned invalid JSON for image prompts");
        }

        // Ensure we have an array of prompts
        if (!Array.isArray(parsed)) {
          console.warn("AI returned non-array prompts, wrapping into array");
          parsed = [parsed];
        }

        // Normalize each entry
        return parsed.map((p) => ({
          imagePrompt: p.imagePrompt || p.prompt || "",
          sceneContent: p.sceneContent || p.content || "",
        }));
      } catch (err) {
        console.error("Image prompt generation error:", err?.message || err);
        // If this fails, return an empty array to allow other parts to proceed
        return [];
      }
    });

    // 4) Generate images for each prompt via your /api/generate-image route
    const GenerateImages = await step.run("generateImages", async () => {
      if (!Array.isArray(GenerateImagePrompts) || GenerateImagePrompts.length === 0) return [];
      try {
        const images = await Promise.all(
          GenerateImagePrompts.map(async (element) => {
            const res = await axios.post(
              `${SERVER_BASE_URL}/api/generate-image`,
              {
                width: 1024,
                height: 1024,
                input: element?.imagePrompt,
                model: "sdxl",
                aspectRatio: "1:1",
              },
              {
                headers: {
                  "x-api-key": VOICE_KEY,
                  "Content-Type": "application/json",
                },
                timeout: 120000,
              }
            );
            if (!res?.data?.image) {
              console.warn("generate-image API returned no image for prompt:", element);
              return null;
            }
            return res.data.image;
          })
        );
        // filter out nulls
        return images.filter(Boolean);
      } catch (err) {
        console.error("Generate image(s) error:", err?.response?.data || err.message || err);
        return [];
      }
    });

    // 5) Update the Convex DB with generated resources
    const updateDB = await step.run("UpdateDB", async () => {
      try {
        // Convert caption to a simple string if it is an object (avoid sending React objects)
        const captionValue = typeof caption === "string" ? caption : caption?.name || "";

        const result = await convex.mutation(api.videoData.UpdateVideoRecord, {
          recordId,
          audioUrl: GenerateAudioFile,
          captionJson: GenerateCaptions,
          images: GenerateImages,
          captionStyle: captionValue,
        });

        console.log("✅ Updated record:", result);
        return result;
      } catch (err) {
        console.error("Convex update error:", err?.message || err);
        throw new Error("Failed to update Convex record: " + (err?.message || "unknown"));
      }
    });

    return { success: true, message: "Executed Successfully", data: updateDB };
  }
);
