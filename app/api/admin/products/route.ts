import { type NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

export async function GET() {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from("products")
      .select(`
        *,
        subcategories(
          name,
          categories(name)
        )
      `)
      .order("name")

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[v0] Error loading products:", error)
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createAdminClient()
    const productData = await request.json()

    const { data, error } = await supabase.from("products").insert(productData).select().single()

    if (error) throw error

    return NextResponse.json({ data })
  } catch (error) {
    console.error("[v0] Error creating product:", error)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
