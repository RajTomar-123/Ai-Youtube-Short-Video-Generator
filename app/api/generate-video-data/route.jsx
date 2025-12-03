// import { NextResponse } from "next/server";
// import { inngest } from "../../../inngest/client";

// export async function POST(req){
//     const formData = await req.json();

//     const result = await inngest.send({
//         name: 'generate-video-data',
//         data:{
//             ...formData
//         }
//     })
//     return NextResponse.json({result: result})
// }

// app/api/generate-video-data/route.js
import { NextResponse } from "next/server";
import { inngest } from "../../../inngest/client"; // adjust path if different
// Note: keep this route lightweight — just enqueue and return

export async function POST(req) {
  try {
    const body = await req.json();

    // basic validation
    if (!body || !body.recordId || !body.script) {
      return NextResponse.json({ ok: false, error: "recordId and script are required" }, { status: 400 });
    }

    // Send event to Inngest — will run your background function
    await inngest.send({
      name: "generate-video-data",
      data: body,
    });

    return NextResponse.json({ ok: true, message: "Job queued" });
  } catch (err) {
    console.error("API /generate-video-data error:", err?.message || err);
    return NextResponse.json({ ok: false, error: err?.message || "Internal Server Error" }, { status: 500 });
  }
}
