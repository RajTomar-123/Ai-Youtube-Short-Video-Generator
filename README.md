🚀 AI YouTube Short Video Generator

Generate YouTube Shorts automatically using AI-powered script writing, text-to-speech, image generation, and video composition.

This project uses Next.js + Inngest + Convex + Deepgram + Custom AI Model APIs to create fully automated video content.

✨ Features

📝 AI Script Generation

🔊 Text-to-Speech Voice Generation (MP3)

🖼 AI Image Prompt Creation

🎨 AI Image Generation (SDXL / Flux)

📝 Automatic Captions via Deepgram

🗄 Database Storage using Convex

⚙️ Background Job Execution via Inngest

🎬 Video Rendering Pipeline

📤 Automatic Upload to Dashboard




🛠 Tech Stack

Feature	Technology

Frontend	Next.js (App Router)

Backend	Next.js API Routes

Background Jobs	Inngest

Database	Convex

AI Image Generation	Aigurulab API 

AI Script Model	Custom Model 

Speech-to-Text	Deepgram

Text-to-Speech	Aigurulab API

HTTP Client	Axios




⚙️ How it Works

User submits topic, script, voice, style

API route sends event to Inngest

Inngest pipeline:

Generate MP3 audio

Generate captions

Generate image prompts

Generate images

Save everything to Convex

Dashboard displays the generated assets
