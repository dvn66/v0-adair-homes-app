import { del } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function DELETE(request: NextRequest) {
  try {
    const { imageId } = await request.json()

    if (!imageId) {
      return NextResponse.json({ error: "Image ID required" }, { status: 400 })
    }

    const supabase = createServerClient()

    // Get image record to get the URL
    const { data: image, error: fetchError } = await supabase
      .from("product_images")
      .select("url")
      .eq("id", imageId)
      .single()

    if (fetchError || !image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 })
    }

    // Delete from Vercel Blob
    await del(image.url)

    // Delete from database
    const { error: deleteError } = await supabase.from("product_images").delete().eq("id", imageId)

    if (deleteError) {
      console.error("Database delete error:", deleteError)
      return NextResponse.json({ error: "Failed to delete image record" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Delete error:", error)
    return NextResponse.json({ error: "Delete failed" }, { status: 500 })
  }
}
