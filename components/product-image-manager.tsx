"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { ImageUpload } from "@/components/image-upload"
import { ImageGallery } from "@/components/image-gallery"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface ProductImage {
  id: string
  url: string
  alt_text: string
  filename: string
  size: number
  mime_type: string
}

interface ProductImageManagerProps {
  productId: string
  productName: string
  onImagesChanged?: () => void
}

export function ProductImageManager({ productId, productName, onImagesChanged }: ProductImageManagerProps) {
  const [images, setImages] = useState<ProductImage[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    loadImages()
  }, [productId])

  const loadImages = async () => {
    try {
      const { data, error } = await supabase
        .from("product_images")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setImages(data || [])
    } catch (error) {
      console.error("Error loading images:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUploaded = (newImage: any) => {
    setImages((prev) => [newImage, ...prev])
    onImagesChanged?.()
  }

  const handleImageDeleted = (imageId: string) => {
    setImages((prev) => prev.filter((img) => img.id !== imageId))
    onImagesChanged?.()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Product Images</CardTitle>
          <CardDescription>
            Manage images for {productName}. Upload high-quality images to showcase product features.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ImageUpload productId={productId} onImageUploaded={handleImageUploaded} />
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h3 className="text-lg font-semibold mb-4">Current Images ({images.length})</h3>
        <ImageGallery images={images} onImageDeleted={handleImageDeleted} showDeleteButton={true} />
      </div>
    </div>
  )
}
