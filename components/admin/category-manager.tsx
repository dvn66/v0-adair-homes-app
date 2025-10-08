"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus, Edit, Trash2, FolderTree } from "lucide-react"
import { toast } from "sonner"

interface Category {
  id: string
  name: string
  description: string
  sort_order: number
  subcategories?: Subcategory[]
}

interface Subcategory {
  id: string
  name: string
  description: string
  category_id: string
  sort_order: number
  product_count?: number
}

export function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<Subcategory | null>(null)
  const [isEditingCategory, setIsEditingCategory] = useState(false)
  const [isEditingSubcategory, setIsEditingSubcategory] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from("categories")
        .select(`
          *,
          subcategories(
            *,
            products(count)
          )
        `)
        .order("sort_order")

      if (error) throw error

      // Process the data to include product counts
      const processedData = data?.map((category) => ({
        ...category,
        subcategories: category.subcategories?.map((sub: any) => ({
          ...sub,
          product_count: sub.products?.length || 0,
        })),
      }))

      setCategories(processedData || [])
    } catch (error) {
      console.error("Error loading categories:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveCategory = async (categoryData: Partial<Category>) => {
    try {
      if (selectedCategory?.id) {
        const { error } = await supabase.from("categories").update(categoryData).eq("id", selectedCategory.id)

        if (error) throw error
        toast.success("Category updated successfully")
      } else {
        const { error } = await supabase.from("categories").insert(categoryData)

        if (error) throw error
        toast.success("Category created successfully")
      }

      loadCategories()
      setIsEditingCategory(false)
      setSelectedCategory(null)
    } catch (error) {
      console.error("Error saving category:", error)
      toast.error("Failed to save category")
    }
  }

  const handleSaveSubcategory = async (subcategoryData: Partial<Subcategory>) => {
    try {
      if (selectedSubcategory?.id) {
        const { error } = await supabase.from("subcategories").update(subcategoryData).eq("id", selectedSubcategory.id)

        if (error) throw error
        toast.success("Subcategory updated successfully")
      } else {
        const { error } = await supabase.from("subcategories").insert(subcategoryData)

        if (error) throw error
        toast.success("Subcategory created successfully")
      }

      loadCategories()
      setIsEditingSubcategory(false)
      setSelectedSubcategory(null)
    } catch (error) {
      console.error("Error saving subcategory:", error)
      toast.error("Failed to save subcategory")
    }
  }

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm("Are you sure? This will also delete all subcategories and products in this category.")) return

    try {
      const { error } = await supabase.from("categories").delete().eq("id", categoryId)

      if (error) throw error
      toast.success("Category deleted successfully")
      loadCategories()
    } catch (error) {
      console.error("Error deleting category:", error)
      toast.error("Failed to delete category")
    }
  }

  const handleDeleteSubcategory = async (subcategoryId: string) => {
    if (!confirm("Are you sure? This will also delete all products in this subcategory.")) return

    try {
      const { error } = await supabase.from("subcategories").delete().eq("id", subcategoryId)

      if (error) throw error
      toast.success("Subcategory deleted successfully")
      loadCategories()
    } catch (error) {
      console.error("Error deleting subcategory:", error)
      toast.error("Failed to delete subcategory")
    }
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Category Management</h2>
          <p className="text-muted-foreground">Organize your product catalog</p>
        </div>
        <Button
          onClick={() => {
            setSelectedCategory(null)
            setIsEditingCategory(true)
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      {/* Categories List */}
      <div className="space-y-4">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <FolderTree className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{category.subcategories?.length || 0} subcategories</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedCategory(category)
                      setIsEditingCategory(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteCategory(category.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            {category.subcategories && category.subcategories.length > 0 && (
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Subcategories</h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedSubcategory({ category_id: category.id } as Subcategory)
                        setIsEditingSubcategory(true)
                      }}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Subcategory
                    </Button>
                  </div>
                  <div className="grid gap-2">
                    {category.subcategories.map((subcategory) => (
                      <div key={subcategory.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{subcategory.name}</p>
                          <p className="text-sm text-muted-foreground">{subcategory.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{subcategory.product_count || 0} products</Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedSubcategory(subcategory)
                              setIsEditingSubcategory(true)
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteSubcategory(subcategory.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* Category Edit Dialog */}
      <Dialog open={isEditingCategory} onOpenChange={setIsEditingCategory}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
            <DialogDescription>
              {selectedCategory ? "Update category information" : "Create a new product category"}
            </DialogDescription>
          </DialogHeader>
          <CategoryForm
            category={selectedCategory}
            onSave={handleSaveCategory}
            onCancel={() => setIsEditingCategory(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Subcategory Edit Dialog */}
      <Dialog open={isEditingSubcategory} onOpenChange={setIsEditingSubcategory}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedSubcategory?.id ? "Edit Subcategory" : "Add New Subcategory"}</DialogTitle>
            <DialogDescription>
              {selectedSubcategory?.id ? "Update subcategory information" : "Create a new subcategory"}
            </DialogDescription>
          </DialogHeader>
          <SubcategoryForm
            subcategory={selectedSubcategory}
            categories={categories}
            onSave={handleSaveSubcategory}
            onCancel={() => setIsEditingSubcategory(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}

// Category Form Component
function CategoryForm({
  category,
  onSave,
  onCancel,
}: {
  category: Category | null
  onSave: (data: Partial<Category>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: category?.name || "",
    description: category?.description || "",
    sort_order: category?.sort_order || 0,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Category Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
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

      <div>
        <Label htmlFor="sort_order">Sort Order</Label>
        <Input
          id="sort_order"
          type="number"
          value={formData.sort_order}
          onChange={(e) => setFormData({ ...formData, sort_order: Number.parseInt(e.target.value) || 0 })}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{category ? "Update Category" : "Create Category"}</Button>
      </div>
    </form>
  )
}

// Subcategory Form Component
function SubcategoryForm({
  subcategory,
  categories,
  onSave,
  onCancel,
}: {
  subcategory: Subcategory | null
  categories: Category[]
  onSave: (data: Partial<Subcategory>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    name: subcategory?.name || "",
    description: subcategory?.description || "",
    category_id: subcategory?.category_id || "",
    sort_order: subcategory?.sort_order || 0,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="category_id">Parent Category</Label>
        <select
          id="category_id"
          value={formData.category_id}
          onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
          className="w-full p-2 border rounded-md"
          required
        >
          <option value="">Select a category...</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="name">Subcategory Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
        />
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

      <div>
        <Label htmlFor="sort_order">Sort Order</Label>
        <Input
          id="sort_order"
          type="number"
          value={formData.sort_order}
          onChange={(e) => setFormData({ ...formData, sort_order: Number.parseInt(e.target.value) || 0 })}
        />
      </div>

      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{subcategory?.id ? "Update Subcategory" : "Create Subcategory"}</Button>
      </div>
    </form>
  )
}
