import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function POST(request: NextRequest) {
  console.log("[v0] Starting file upload process")

  console.log("[v0] Request details:", {
    method: request.method,
    url: request.url,
    headers: Object.fromEntries(request.headers.entries()),
    hasBody: !!request.body,
  })

  let formData: FormData

  try {
    console.log("[v0] Attempting to parse form data...")
    formData = await request.formData()
    console.log("[v0] Form data parsing successful")

    const entries = Array.from(formData.entries())
    console.log(
      "[v0] Form data entries:",
      entries.map(([key, value]) => ({
        key,
        valueType: typeof value,
        isFile: value instanceof File,
        fileName: value instanceof File ? value.name : undefined,
        fileSize: value instanceof File ? value.size : undefined,
      })),
    )
  } catch (formDataError) {
    console.error("[v0] Form data parsing failed:", {
      error: formDataError,
      message: formDataError instanceof Error ? formDataError.message : "Unknown error",
      stack: formDataError instanceof Error ? formDataError.stack : undefined,
    })
    return NextResponse.json(
      {
        error: "Failed to parse form data",
        details: formDataError instanceof Error ? formDataError.message : "Unknown error",
      },
      { status: 400 },
    )
  }

  try {
    const file = formData.get("file") as File
    const productId = formData.get("productId") as string
    const altText = (formData.get("altText") as string) || ""

    console.log("[v0] Extracted data:", {
      hasFile: !!file,
      fileName: file?.name,
      fileSize: file?.size,
      productId,
      altText,
    })

    if (!file || !file.name) {
      return NextResponse.json({ error: "No valid file provided" }, { status: 400 })
    }

    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 })
    }

    // Generate unique filename
    const timestamp = Date.now()
    const filename = `products/${productId}/${timestamp}-${file.name}`

    // Upload to Vercel Blob
    const blob = await put(filename, file, {
      access: "public",
    })

    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from("product_images")
      .insert({
        product_id: productId,
        image_url: blob.url,
        alt_text: altText,
        sort_order: 0, // Default sort order
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Database error:", error)
      return NextResponse.json({ error: "Failed to save image record" }, { status: 500 })
    }

    console.log("[v0] Upload completed successfully")
    return NextResponse.json({
      id: data.id,
      url: blob.url,
      filename: file.name,
      size: file.size,
      type: file.type,
      altText: altText,
    })
  } catch (error) {
    console.error("[v0] Upload processing failed:", error)
    return NextResponse.json(
      {
        error: "Upload processing failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
