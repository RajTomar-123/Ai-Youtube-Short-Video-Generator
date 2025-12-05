# 🚀 AI YouTube Short Video Generator

Generate **YouTube Shorts automatically using AI** — from script writing to voice generation, captions, images, and final video rendering. This system creates **fully automated short-form video content** with a complete background processing pipeline.

Built using **Next.js + Inngest + Convex + Deepgram + Custom AI Models**.

---

## ✨ Features

### 📝 AI Script Generation
- Automatically generates video scripts based on user topic input.

### 🔊 Text-to-Speech (MP3)
- Converts scripts into natural-sounding voice using AI.

### 🖼 AI Image Prompt Creation
- Generates intelligent prompts for image creation.

### 🎨 AI Image Generation
- Supports **SDXL / Flux** image models.

### 📝 Automatic Captions
- Real-time speech-to-text captions using **Deepgram**.

### 🗄 Database Storage
- All generated content is stored securely in **Convex**.

### ⚙️ Background Job Execution
- All heavy tasks are processed using **Inngest background workers**.

### 🎬 Video Rendering Pipeline
- Automatically combines:
  - Audio
  - Images
  - Captions  
  into final video output.

### 📤 Auto Upload to Dashboard
- Generated videos and assets are automatically displayed in the user dashboard.

---

## 🛠️ Tech Stack

| Feature | Technology |
|--------|-----------|
| **Frontend** | Next.js (App Router) |
| **Backend** | Next.js API Routes |
| **Background Jobs** | Inngest |
| **Database** | Convex |
| **AI Image Generation** | Aigurulab API |
| **AI Script Model** | Custom AI Model |
| **Speech-to-Text** | Deepgram |
| **Text-to-Speech** | Aigurulab API |
| **HTTP Client** | Axios |

---

## ⚙️ How It Works

1. User submits:
   - Topic  
   - Script preference  
   - Voice style  
   - Image style  

2. API Route triggers an **Inngest event**.

3. Inngest pipeline executes the following steps:
   - Generate MP3 audio (Text-to-Speech)
   - Generate captions using Deepgram
   - Generate AI image prompts
   - Generate AI images
   - Store all assets into **Convex Database**

4. Dashboard automatically displays:
   - Generated images
   - Captions
   - Audio
   - Final video output
