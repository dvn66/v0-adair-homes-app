"use client"

import { useState } from "react"
import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { X, Plus, Minus, ShoppingCart, Printer, Save } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

export function SelectionCart() {
  const {
    state,
    removeFromCart,
    updateQuantity,
    updateFinish,
    updateNotes,
    clearCart,
    setCartOpen,
    getTotalItems,
    getTotalPrice,
  } = useCart()

  const [savingSelection, setSavingSelection] = useState(false)
  const [selectionName, setSelectionName] = useState("")

  const handleSaveSelection = async () => {
    if (!selectionName.trim()) {
      toast.error("Please enter a name for your selection")
      return
    }

    setSavingSelection(true)
    try {
      // This would save to the selection_sets table
      // Implementation would depend on your backend setup
      toast.success("Selection saved successfully!")
      setSelectionName("")
    } catch (error) {
      toast.error("Failed to save selection")
    } finally {
      setSavingSelection(false)
    }
  }

  return (
    <Sheet open={state.isOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Your Selections
            {getTotalItems() > 0 && <Badge variant="secondary">{getTotalItems()} items</Badge>}
          </SheetTitle>
          <SheetDescription>Review and manage your selected home options</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col h-full">
          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-4 py-4">
              {state.items.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No selections yet</p>
                  <p className="text-sm text-muted-foreground">Browse the catalog to add options</p>
                </div>
              ) : (
                <>
                  {state.items.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{item.product_name}</h4>
                            {item.product_brand && (
                              <p className="text-xs text-muted-foreground">{item.product_brand}</p>
                            )}
                            {item.product_option_code && (
                              <Badge variant="outline" className="text-xs mt-1">
                                {item.product_option_code}
                              </Badge>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(item.id)}
                            className="h-6 w-6 p-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 mb-3">
                          <Label className="text-xs">Qty:</Label>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="h-6 w-6 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => updateQuantity(item.id, Number.parseInt(e.target.value) || 1)}
                              className="w-16 h-6 text-center text-xs"
                              min="1"
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="h-6 w-6 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>

                        {/* Finish Selection */}
                        {item.selected_finish && (
                          <div className="mb-3">
                            <Label className="text-xs">Finish:</Label>
                            <Input
                              value={item.selected_finish}
                              onChange={(e) => updateFinish(item.id, e.target.value)}
                              className="h-6 text-xs mt-1"
                              placeholder="Select finish..."
                            />
                          </div>
                        )}

                        {/* Notes */}
                        <div className="mb-3">
                          <Label className="text-xs">Notes:</Label>
                          <Textarea
                            value={item.notes || ""}
                            onChange={(e) => updateNotes(item.id, e.target.value)}
                            placeholder="Add notes or special instructions..."
                            className="h-16 text-xs mt-1 resize-none"
                          />
                        </div>

                        {/* Price */}
                        {item.price && (
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-muted-foreground">${item.price.toLocaleString()} each</span>
                            <span className="font-medium">${(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                  {/* Total */}
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-center font-semibold">
                        <span>Total:</span>
                        <span className="text-lg">${getTotalPrice().toLocaleString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </ScrollArea>

          {/* Actions */}
          {state.items.length > 0 && (
            <div className="border-t pt-4 space-y-3">
              {/* Save Selection */}
              <div className="space-y-2">
                <Label className="text-sm">Save Selection Set</Label>
                <div className="flex gap-2">
                  <Input
                    value={selectionName}
                    onChange={(e) => setSelectionName(e.target.value)}
                    placeholder="Enter selection name..."
                    className="text-sm"
                  />
                  <Button size="sm" onClick={handleSaveSelection} disabled={savingSelection}>
                    <Save className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Link href="/print-selections" className="flex-1">
                  <Button className="w-full" size="sm">
                    <Printer className="h-4 w-4 mr-2" />
                    Print Sheet
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={clearCart} className="flex-1 bg-transparent">
                  Clear All
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
