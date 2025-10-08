"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { X, ZoomIn, Download } from "lucide-react"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "sonner"

interface Image {
  id: string
  image_url: string
  alt_text: string
}

interface ImageGalleryProps {
  images: Image[]
  onImageDeleted?: (imageId: string) => void
  showDeleteButton?: boolean
}

export function ImageGallery({ images, onImageDeleted, showDeleteButton = false }: ImageGalleryProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (imageId: string) => {
    setDeletingId(imageId)

    try {
      const response = await fetch("/api/delete-image", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageId }),
      })

      if (!response.ok) {
        throw new Error("Delete failed")
      }

      onImageDeleted?.(imageId)
      toast.success("Image deleted successfully")
    } catch (error) {
      console.error("Delete error:", error)
      toast.error("Failed to delete image")
    } finally {
      setDeletingId(null)
    }
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No images uploaded yet</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {images.map((image) => (
        <Card key={image.id} className="group relative overflow-hidden">
          <CardContent className="p-0">
            <div className="aspect-square relative">
              <img
                src={image.image_url || "/placeholder.svg"}
                alt={image.alt_text || "Product image"}
                className="w-full h-full object-cover"
              />

              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="secondary">
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl">
                    <img
                      src={image.image_url || "/placeholder.svg"}
                      alt={image.alt_text || "Product image"}
                      className="w-full h-auto max-h-[80vh] object-contain"
                    />
                  </DialogContent>
                </Dialog>

                <Button size="sm" variant="secondary" onClick={() => window.open(image.image_url, "_blank")}>
                  <Download className="h-4 w-4" />
                </Button>

                {showDeleteButton && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(image.id)}
                    disabled={deletingId === image.id}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {image.alt_text && (
              <div className="p-3">
                <p className="text-xs text-muted-foreground truncate">{image.alt_text}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
