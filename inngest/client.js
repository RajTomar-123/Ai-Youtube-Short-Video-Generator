import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "ai-youtube-short-video-generator",
  eventKey: process.env.INNGEST_EVENT_KEY, // <== add this line
});
