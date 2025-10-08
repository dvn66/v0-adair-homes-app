"use client"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductManager } from "@/components/admin/product-manager"
import { CategoryManager } from "@/components/admin/category-manager"
import { SelectionViewer } from "@/components/admin/selection-viewer"

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-balance">Admin Dashboard</h1>
              <p className="text-xl text-muted-foreground mt-2 text-pretty">
                Manage products, categories, and customer selections
              </p>
            </div>
            <Button variant="outline" onClick={() => window.open("/", "_blank")}>
              View Customer Site
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Main Admin Tabs */}
        <Tabs defaultValue="products" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="selections">Customer Selections</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <ProductManager />
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <CategoryManager />
          </TabsContent>

          <TabsContent value="selections" className="space-y-6">
            <SelectionViewer />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
