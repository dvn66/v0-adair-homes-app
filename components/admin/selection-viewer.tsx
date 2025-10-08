"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { format } from "date-fns"

interface SelectionSet {
  id: string
  name: string
  created_at: string
  updated_at: string
  total_items: number
  user_selections?: Selection[]
}

interface Selection {
  id: string
  quantity: number
  selected_finish: string
  notes: string
  products: {
    name: string
    brand: string
    option_code: string
    price: number
  }
}

export function SelectionViewer() {
  const [selectionSets, setSelectionSets] = useState<SelectionSet[]>([])
  const [selectedSet, setSelectedSet] = useState<SelectionSet | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [showDetails, setShowDetails] = useState(false)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    loadSelectionSets()
  }, [])

  const loadSelectionSets = async () => {
    try {
      const { data, error } = await supabase
        .from("selection_sets")
        .select(`
          *,
          user_selections(
            id,
            quantity,
            selected_finish,
            notes,
            products(
              name,
              brand,
              option_code,
              price
            )
          )
        `)
        .order("updated_at", { ascending: false })

      if (error) throw error

      // Process data to include total items count
      const processedData = data?.map((set) => ({
        ...set,
        total_items: set.user_selections?.reduce((sum: number, sel: any) => sum + sel.quantity, 0) || 0,
      }))

      setSelectionSets(processedData || [])
    } catch (error) {
      console.error("Error loading selection sets:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredSets = selectionSets.filter(
    (set) =>
      set.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      set.id.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const calculateTotal = (selections: Selection[]) => {
    return selections.reduce((total, selection) => {
      return total + selection.products.price * selection.quantity
    }, 0)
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
          <h2 className="text-2xl font-bold">Customer Selections</h2>
          <p className="text-muted-foreground">View and manage customer selection sets</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">🔍</span>
        <Input
          placeholder="Search selections..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Selection Sets List */}
      <div className="grid gap-4">
        {filteredSets.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-muted-foreground">No customer selections found</p>
            </CardContent>
          </Card>
        ) : (
          filteredSets.map((set) => (
            <Card key={set.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{set.name}</CardTitle>
                    <CardDescription>Selection ID: {set.id.slice(0, 8)}...</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{set.total_items} items</Badge>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedSet(set)
                        setShowDetails(true)
                      }}
                    >
                      <span className="mr-1">👁️</span>
                      View Details
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <span>📅</span>
                      Created: {format(new Date(set.created_at), "MMM d, yyyy")}
                    </div>
                    <div className="flex items-center gap-1">
                      <span>📦</span>
                      Last updated: {format(new Date(set.updated_at), "MMM d, yyyy")}
                    </div>
                  </div>
                  {set.user_selections && set.user_selections.length > 0 && (
                    <div className="font-semibold text-foreground">
                      Total: ${calculateTotal(set.user_selections).toLocaleString()}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Selection Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Selection Details</DialogTitle>
            <DialogDescription>
              {selectedSet?.name} - {selectedSet?.user_selections?.length || 0} products selected
            </DialogDescription>
          </DialogHeader>

          {selectedSet && selectedSet.user_selections && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold">{selectedSet.total_items}</p>
                  <p className="text-sm text-muted-foreground">Total Items</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">{selectedSet.user_selections.length}</p>
                  <p className="text-sm text-muted-foreground">Products</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">${calculateTotal(selectedSet.user_selections).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                </div>
              </div>

              {/* Selection Items */}
              <div className="space-y-3">
                <h4 className="font-semibold">Selected Products</h4>
                {selectedSet.user_selections.map((selection) => (
                  <Card key={selection.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h5 className="font-medium">{selection.products.name}</h5>
                          {selection.products.brand && (
                            <p className="text-sm text-muted-foreground">{selection.products.brand}</p>
                          )}
                          {selection.selected_finish && <p className="text-sm">Finish: {selection.selected_finish}</p>}
                          {selection.notes && (
                            <p className="text-sm text-muted-foreground mt-1">Notes: {selection.notes}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">Qty: {selection.quantity}</Badge>
                            {selection.products.option_code && (
                              <Badge variant="secondary">{selection.products.option_code}</Badge>
                            )}
                          </div>
                          <p className="font-semibold mt-1">
                            ${(selection.products.price * selection.quantity).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ${selection.products.price.toLocaleString()} each
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
