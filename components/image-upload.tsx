"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "sonner"

interface ImageUploadProps {
  productId: string
  onImageUploaded: (image: any) => void
}

export function ImageUpload({ productId, onImageUploaded }: ImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  const handleUpload = async (file: File, altText = "") => {
    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("productId", productId)
      formData.append("altText", altText)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Upload failed")
      }

      const result = await response.json()
      onImageUploaded(result)
      toast.success("Image uploaded successfully")
    } catch (error) {
      console.error("Upload error:", error)
      toast.error("Failed to upload image")
    } finally {
      setIsUploading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleUpload(file)
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const file = e.dataTransfer.files?.[0]
    if (file && (file.type.startsWith("image/") || file.type === "image/heic" || file.type === "image/heif")) {
      handleUpload(file)
    }
  }

  return (
    <Card className="border-dashed border-2 border-muted-foreground/25">
      <CardContent className="p-6">
        <div
          className={`relative flex flex-col items-center justify-center space-y-4 p-8 rounded-lg transition-colors ${
            dragActive ? "bg-muted" : "hover:bg-muted/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {isUploading ? (
            <div className="flex flex-col items-center space-y-2">
              <div className="text-2xl animate-spin">⏳</div>
              <p className="text-sm text-muted-foreground">Uploading...</p>
            </div>
          ) : (
            <>
              <div className="text-2xl text-muted-foreground">📤</div>
              <div className="text-center">
                <p className="text-sm font-medium">Drop images here or click to upload</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF, HEIC up to 10MB</p>
              </div>
              <Label htmlFor="file-upload" className="cursor-pointer">
                <Button variant="outline" size="sm" asChild>
                  <span>Choose File</span>
                </Button>
                <Input
                  id="file-upload"
                  type="file"
                  accept="image/*,.heic,.heif"
                  className="sr-only"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                />
              </Label>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
