"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { useCart } from "@/lib/cart-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface Category {
  id: string
  name: string
  description: string
  sort_order: number
}

interface Subcategory {
  id: string
  category_id: string
  name: string
  description: string
  sort_order: number
}

interface ProductImage {
  id: string
  url: string
  alt_text: string
  filename: string
}

interface Product {
  id: string
  subcategory_id: string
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
  sort_order: number
  images?: ProductImage[]
}

export function CatalogBrowser() {
  const [categories, setCategories] = useState<Category[]>([])
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [showProductDetail, setShowProductDetail] = useState(false)

  const { addToCart, toggleCart, getTotalItems, state } = useCart()
  const [selectedFinishes, setSelectedFinishes] = useState<Record<string, string>>({})

  const supabase = createClient()

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    if (selectedCategory) {
      loadSubcategories(selectedCategory)
    }
  }, [selectedCategory])

  useEffect(() => {
    if (selectedSubcategory) {
      loadProducts(selectedSubcategory)
    }
  }, [selectedSubcategory])

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order")

      if (error) throw error
      setCategories(data || [])

      // Auto-select first category
      if (data && data.length > 0) {
        setSelectedCategory(data[0].id)
      }
    } catch (error) {
      console.error("Error loading categories:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadSubcategories = async (categoryId: string) => {
    try {
      const { data, error } = await supabase
        .from("subcategories")
        .select("*")
        .eq("category_id", categoryId)
        .order("sort_order")

      if (error) throw error
      setSubcategories(data || [])

      // Auto-select first subcategory
      if (data && data.length > 0) {
        setSelectedSubcategory(data[0].id)
      }
    } catch (error) {
      console.error("Error loading subcategories:", error)
    }
  }

  const loadProducts = async (subcategoryId: string) => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          images:product_images(
            id,
            image_url,
            alt_text
          )
        `)
        .eq("subcategory_id", subcategoryId)
        .order("sort_order")

      if (error) throw error
      const productsWithMappedImages = data?.map((product) => ({
        ...product,
        images: product.images?.map((img: any) => ({
          id: img.id,
          url: img.image_url,
          alt_text: img.alt_text,
          filename: img.alt_text || "product-image",
        })),
      }))
      setProducts(productsWithMappedImages || [])
    } catch (error) {
      console.error("Error loading products:", error)
    }
  }

  const handleAddToCart = (product: Product) => {
    const selectedFinish = selectedFinishes[product.id]
    addToCart(product, selectedFinish, 1)
  }

  const handleFinishChange = (productId: string, finish: string) => {
    setSelectedFinishes((prev) => ({
      ...prev,
      [productId]: finish,
    }))
  }

  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product)
    setShowProductDetail(true)
  }

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const isProductInCart = (productId: string, finish?: string) => {
    return state.items.some(
      (item) => item.product_id === productId && (finish ? item.selected_finish === finish : true),
    )
  }

  const getProductQuantityInCart = (productId: string, finish?: string) => {
    const item = state.items.find(
      (item) => item.product_id === productId && (finish ? item.selected_finish === finish : true),
    )
    return item ? item.quantity : 0
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading catalog...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col gap-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold text-balance">Adair Homes Options</h1>
                <p className="text-xl text-muted-foreground mt-2 text-pretty">
                  Browse and select premium options for your custom home build
                </p>
              </div>
              <div className="flex gap-2">
                {/* Admin access button */}
                <Button variant="outline" asChild>
                  <a href="/admin">Admin</a>
                </Button>
                <Button onClick={toggleCart} className="relative">
                  🛒 Selections
                  {getTotalItems() > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {getTotalItems()}
                    </Badge>
                  )}
                </Button>
              </div>
            </div>

            {/* Search and Controls */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">
                  🔍
                </span>
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="sticky top-8 space-y-6">
              {/* Categories */}
              <div>
                <h3 className="font-semibold mb-4">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                        selectedCategory === category.id
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-accent hover:text-accent-foreground",
                      )}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subcategories */}
              {subcategories.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-4">Subcategories</h3>
                  <div className="space-y-2">
                    {subcategories.map((subcategory) => (
                      <button
                        key={subcategory.id}
                        onClick={() => setSelectedSubcategory(subcategory.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                          selectedSubcategory === subcategory.id
                            ? "bg-secondary text-secondary-foreground"
                            : "hover:bg-accent hover:text-accent-foreground",
                        )}
                      >
                        {subcategory.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {filteredProducts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No products found in this category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const selectedFinish = selectedFinishes[product.id]
                  const inCart = isProductInCart(product.id, selectedFinish)
                  const cartQuantity = getProductQuantityInCart(product.id, selectedFinish)

                  return (
                    <Card key={product.id} className="group hover:shadow-lg transition-shadow">
                      {product.images && product.images.length > 0 && (
                        <div className="relative aspect-video overflow-hidden rounded-t-lg">
                          <img
                            src={product.images[0].url || "/placeholder.svg?height=200&width=300&query=product"}
                            alt={product.images[0].alt_text || product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {product.images.length > 1 && (
                            <Badge variant="secondary" className="absolute top-2 right-2">
                              +{product.images.length - 1} more
                            </Badge>
                          )}
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="secondary"
                                className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                🔍
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-4xl">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {product.images.map((image) => (
                                  <img
                                    key={image.id}
                                    src={image.url || "/placeholder.svg"}
                                    alt={image.alt_text || product.name}
                                    className="w-full h-auto rounded-lg"
                                  />
                                ))}
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      )}

                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg text-balance">{product.name}</CardTitle>
                            {product.brand && <p className="text-sm text-muted-foreground mt-1">{product.brand}</p>}
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            {product.is_standard && <Badge variant="secondary">Standard</Badge>}
                            {product.option_code && (
                              <Badge variant="outline" className="text-xs">
                                {product.option_code}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {product.description && (
                          <CardDescription className="text-pretty">{product.description}</CardDescription>
                        )}
                      </CardHeader>

                      <CardContent>
                        {/* Product Details */}
                        {product.details && product.details.length > 0 && (
                          <div className="space-y-2 mb-4">
                            <h4 className="font-medium text-sm">Features:</h4>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {product.details.slice(0, 4).map((detail, index) => (
                                <li key={index} className="flex items-start gap-2">
                                  <span className="w-1 h-1 bg-muted-foreground rounded-full mt-2 flex-shrink-0"></span>
                                  <span>{detail}</span>
                                </li>
                              ))}
                              {product.details.length > 4 && (
                                <li className="text-xs text-muted-foreground">
                                  +{product.details.length - 4} more features
                                </li>
                              )}
                            </ul>
                          </div>
                        )}

                        {/* Dimensions */}
                        {product.dimensions && (
                          <div className="mb-4">
                            <h4 className="font-medium text-sm mb-1">Dimensions:</h4>
                            <p className="text-sm text-muted-foreground">{product.dimensions}</p>
                          </div>
                        )}

                        {/* Finish Options */}
                        {product.finish_options && product.finish_options.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium text-sm mb-2">Select Finish:</h4>
                            <Select
                              value={selectedFinishes[product.id] || ""}
                              onValueChange={(value) => handleFinishChange(product.id, value)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Choose finish..." />
                              </SelectTrigger>
                              <SelectContent>
                                {product.finish_options.map((finish, index) => (
                                  <SelectItem key={index} value={finish}>
                                    {finish}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        )}

                        {/* Price */}
                        {product.price && (
                          <div className="mb-4">
                            <p className="font-semibold">${product.price.toLocaleString()}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex gap-2 pt-4 border-t border-border">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => handleAddToCart(product)}
                            variant={inCart ? "secondary" : "default"}
                          >
                            {inCart ? <>✓ Added ({cartQuantity})</> : <>+ Add to Selection</>}
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleViewDetails(product)}>
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      <Dialog open={showProductDetail} onOpenChange={setShowProductDetail}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedProduct && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-balance">{selectedProduct.name}</h2>
                  {selectedProduct.brand && (
                    <p className="text-lg text-muted-foreground mt-1">{selectedProduct.brand}</p>
                  )}
                  {selectedProduct.style && <p className="text-sm text-muted-foreground">{selectedProduct.style}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  {selectedProduct.is_standard && <Badge variant="secondary">Standard</Badge>}
                  {selectedProduct.option_code && <Badge variant="outline">{selectedProduct.option_code}</Badge>}
                  {selectedProduct.price && (
                    <p className="text-xl font-semibold">${selectedProduct.price.toLocaleString()}</p>
                  )}
                </div>
              </div>

              {/* Images */}
              {selectedProduct.images && selectedProduct.images.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Product Images</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {selectedProduct.images.map((image) => (
                      <div key={image.id} className="aspect-video overflow-hidden rounded-lg border">
                        <img
                          src={image.url || "/placeholder.svg?height=200&width=300&query=product"}
                          alt={image.alt_text || selectedProduct.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              {selectedProduct.description && (
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-muted-foreground text-pretty">{selectedProduct.description}</p>
                </div>
              )}

              {/* Features */}
              {selectedProduct.details && selectedProduct.details.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Features & Details</h3>
                  <ul className="space-y-2">
                    {selectedProduct.details.map((detail, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                        <span className="text-muted-foreground">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedProduct.dimensions && (
                  <div>
                    <h3 className="font-semibold mb-2">Dimensions</h3>
                    <p className="text-muted-foreground">{selectedProduct.dimensions}</p>
                  </div>
                )}

                {selectedProduct.finish_options && selectedProduct.finish_options.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Available Finishes</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.finish_options.map((finish, index) => (
                        <Badge key={index} variant="outline">
                          {finish}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-border">
                {selectedProduct.finish_options && selectedProduct.finish_options.length > 0 && (
                  <div className="flex-1">
                    <Select
                      value={selectedFinishes[selectedProduct.id] || ""}
                      onValueChange={(value) => handleFinishChange(selectedProduct.id, value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose finish..." />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedProduct.finish_options.map((finish, index) => (
                          <SelectItem key={index} value={finish}>
                            {finish}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button
                  onClick={() => handleAddToCart(selectedProduct)}
                  className="min-w-[140px]"
                  variant={
                    isProductInCart(selectedProduct.id, selectedFinishes[selectedProduct.id]) ? "secondary" : "default"
                  }
                >
                  {isProductInCart(selectedProduct.id, selectedFinishes[selectedProduct.id]) ? (
                    <>✓ Added ({getProductQuantityInCart(selectedProduct.id, selectedFinishes[selectedProduct.id])})</>
                  ) : (
                    <>+ Add to Selection</>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
