"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ProductImageManager } from "@/components/product-image-manager"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "sonner"

interface Product {
  id: string
  name: string
  description: string
  details: string[]
  option_code: string
  brand: string
  style: string
  dimensions: string
  finish_options: string[]
  price: number
  is_standard: boolean
  is_available: boolean
  subcategory_id: string
  subcategories?: { name: string; categories?: { name: string } }
}

interface Subcategory {
  id: string
  name: string
  category_id: string
  categories?: { name: string }
}

export function ProductManager() {
  const [products, setProducts] = useState<Product[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showImageManager, setShowImageManager] = useState(false)
  const [loading, setLoading] = useState(true)
  const [productImageCounts, setProductImageCounts] = useState<Record<string, number>>({})

  const supabase = createClient()

  const loadSubcategories = async () => {
    try {
      const { data, error } = await supabase.from("subcategories").select("*")

      if (error) throw error
      setSubcategories(data || [])
    } catch (error) {
      console.error("Error loading subcategories:", error)
    }
  }

  useEffect(() => {
    loadProducts()
    loadSubcategories()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await fetch("/api/admin/products")
      const { data, error } = await response.json()

      if (error) throw new Error(error)
      setProducts(data || [])

      if (data) {
        loadProductImageCounts(data.map((p) => p.id))
      }
    } catch (error) {
      console.error("Error loading products:", error)
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  const loadProductImageCounts = async (productIds: string[]) => {
    try {
      const { data, error } = await supabase.from("product_images").select("product_id").in("product_id", productIds)

      if (error) throw error

      const counts: Record<string, number> = {}
      productIds.forEach((id) => (counts[id] = 0))

      data?.forEach((image) => {
        counts[image.product_id] = (counts[image.product_id] || 0) + 1
      })

      setProductImageCounts(counts)
    } catch (error) {
      console.error("Error loading image counts:", error)
    }
  }

  const handleSaveProduct = async (productData: Partial<Product>) => {
    try {
      if (selectedProduct?.id) {
        const response = await fetch(`/api/admin/products/${selectedProduct.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        })

        const result = await response.json()
        if (result.error) throw new Error(result.error)

        toast.success("Product updated successfully")
      } else {
        const response = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productData),
        })

        const result = await response.json()
        if (result.error) throw new Error(result.error)

        toast.success("Product created successfully")
      }

      loadProducts()
      setIsEditing(false)
      setSelectedProduct(null)
    } catch (error) {
      console.error("Error saving product:", error)
      toast.error(error instanceof Error ? error.message : "Failed to save product")
    }
  }

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return

    try {
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      })

      const result = await response.json()
      if (result.error) throw new Error(result.error)

      toast.success("Product deleted successfully")
      loadProducts()
    } catch (error) {
      console.error("Error deleting product:", error)
      toast.error(error instanceof Error ? error.message : "Failed to delete product")
    }
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.option_code?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Product Management</h2>
          <p className="text-muted-foreground">Manage your product catalog and images</p>
        </div>
        <Button
          onClick={() => {
            setSelectedProduct(null)
            setIsEditing(true)
          }}
        >
          <span className="mr-2">➕</span>
          Add Product
        </Button>
      </div>

      <div className="relative max-w-md">
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">🔍</span>
        <Input
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-4">
        {filteredProducts.map((product) => (
          <Card key={product.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{product.name}</CardTitle>
                  <CardDescription>
                    {product.subcategories?.categories?.name} → {product.subcategories?.name}
                  </CardDescription>
                  {product.brand && <p className="text-sm text-muted-foreground mt-1">{product.brand}</p>}
                </div>
                <div className="flex items-center gap-2">
                  {product.is_standard && <Badge variant="secondary">Standard</Badge>}
                  {!product.is_available && <Badge variant="destructive">Unavailable</Badge>}
                  {product.option_code && <Badge variant="outline">{product.option_code}</Badge>}
                  {productImageCounts[product.id] > 0 && (
                    <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                      {productImageCounts[product.id]} image{productImageCounts[product.id] !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {product.price && <p className="font-semibold">${product.price.toLocaleString()}</p>}
                  {product.dimensions && <p className="text-sm text-muted-foreground">{product.dimensions}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={productImageCounts[product.id] > 0 ? "default" : "outline"}
                    onClick={() => {
                      setSelectedProduct(product)
                      setShowImageManager(true)
                    }}
                    className="flex items-center gap-2 min-w-[100px]"
                  >
                    <span>🖼️</span>
                    <span>
                      {productImageCounts[product.id] > 0 ? `${productImageCounts[product.id]} Images` : "Add Images"}
                    </span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedProduct(product)
                      setIsEditing(true)
                    }}
                    className="flex items-center gap-2"
                  >
                    <span>✏️</span>
                    <span className="hidden sm:inline">Edit</span>
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteProduct(product.id)}>
                    <span>🗑️</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
            <DialogDescription>
              {selectedProduct ? "Update product information" : "Create a new product in the catalog"}
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            product={selectedProduct}
            subcategories={subcategories}
            onSave={handleSaveProduct}
            onCancel={() => setIsEditing(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showImageManager} onOpenChange={setShowImageManager}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Product Images</DialogTitle>
            <DialogDescription>Upload and manage images for {selectedProduct?.name}</DialogDescription>
          </DialogHeader>
          {selectedProduct && (
            <ProductImageManager
              productId={selectedProduct.id}
              productName={selectedProduct.name}
              onImagesChanged={() => loadProductImageCounts([selectedProduct.id])}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ProductForm({
  product,
  subcategories,
  onSave,
  onCancel,
}: {
  product: Product | null
  subcategories: Subcategory[]
  onSave: (data: Partial<Product>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    details: product?.details?.join("\n") || "",
    option_code: product?.option_code || "",
    brand: product?.brand || "",
    style: product?.style || "",
    dimensions: product?.dimensions || "",
    finish_options: product?.finish_options?.join("\n") || "",
    price: product?.price || 0,
    is_standard: product?.is_standard || false,
    is_available: product?.is_available ?? true,
    subcategory_id: product?.subcategory_id || "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const processedData = {
      ...formData,
      details: formData.details.split("\n").filter((d) => d.trim()),
      finish_options: formData.finish_options.split("\n").filter((f) => f.trim()),
    }

    onSave(processedData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">Product Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>
        <div>
          <Label htmlFor="subcategory">Category</Label>
          <Select
            value={formData.subcategory_id}
            onValueChange={(value) => setFormData({ ...formData, subcategory_id: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category..." />
            </SelectTrigger>
            <SelectContent>
              {subcategories.map((sub) => (
                <SelectItem key={sub.id} value={sub.id}>
                  {sub.categories?.name} → {sub.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="brand">Brand</Label>
          <Input
            id="brand"
            value={formData.brand}
            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="option_code">Option Code</Label>
          <Input
            id="option_code"
            value={formData.option_code}
            onChange={(e) => setFormData({ ...formData, option_code: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="style">Style</Label>
          <Input
            id="style"
            value={formData.style}
            onChange={(e) => setFormData({ ...formData, style: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="dimensions">Dimensions</Label>
          <Input
            id="dimensions"
            value={formData.dimensions}
            onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="price">Price ($)</Label>
        <Input
          id="price"
          type="number"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: Number.parseFloat(e.target.value) || 0 })}
        />
      </div>

      <div>
        <Label htmlFor="details">Features (one per line)</Label>
        <Textarea
          id="details"
          value={formData.details}
          onChange={(e) => setFormData({ ...formData, details: e.target.value })}
          rows={4}
          placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
        />
      </div>

      <div>
        <Label htmlFor="finish_options">Finish Options (one per line)</Label>
        <Textarea
          id="finish_options"
          value={formData.finish_options}
          onChange={(e) => setFormData({ ...formData, finish_options: e.target.value })}
          rows={3}
          placeholder="Brushed Nickel&#10;Oil Rubbed Bronze&#10;Chrome"
        />
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="is_standard"
            checked={formData.is_standard}
            onCheckedChange={(checked) => setFormData({ ...formData, is_standard: checked })}
          />
          <Label htmlFor="is_standard">Standard Option</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="is_available"
            checked={formData.is_available}
            onCheckedChange={(checked) => setFormData({ ...formData, is_available: checked })}
          />
          <Label htmlFor="is_available">Available</Label>
        </div>
      </div>

      <Separator />

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{product ? "Update Product" : "Create Product"}</Button>
      </div>
    </form>
  )
}
