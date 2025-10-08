"use client"

import { useState } from "react"
import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Minus, Plus, Trash2, FileText } from "lucide-react"

export function CartSidebar() {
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
  const [expandedNotes, setExpandedNotes] = useState<string | null>(null)

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
    } else {
      updateQuantity(itemId, newQuantity)
    }
  }

  const handleNotesChange = (itemId: string, notes: string) => {
    updateNotes(itemId, notes)
  }

  return (
    <Sheet open={state.isOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Your Selections
            {getTotalItems() > 0 && (
              <Badge variant="secondary" className="ml-auto">
                {getTotalItems()} items
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>Review and manage your custom home option selections</SheetDescription>
        </SheetHeader>

        {state.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold mb-2">No selections yet</h3>
            <p className="text-sm text-muted-foreground text-pretty">
              Browse the catalog and add products to start building your custom home options list.
            </p>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <ScrollArea className="flex-1 -mx-6 px-6">
              <div className="space-y-4 py-4">
                {state.items.map((item) => (
                  <div key={item.id} className="border border-border rounded-lg p-4 space-y-3">
                    {/* Product Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm text-balance">{item.product_name}</h4>
                        {item.product_brand && (
                          <p className="text-xs text-muted-foreground mt-1">{item.product_brand}</p>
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
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3">
                      <Label className="text-xs font-medium">Quantity:</Label>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, Number.parseInt(e.target.value) || 0)}
                          className="w-16 h-8 text-center text-sm"
                          min="0"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="h-8 w-8 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Finish Selection */}
                    {item.selected_finish && (
                      <div className="space-y-2">
                        <Label className="text-xs font-medium">Selected Finish:</Label>
                        <Badge variant="secondary" className="text-xs">
                          {item.selected_finish}
                        </Badge>
                      </div>
                    )}

                    {/* Price */}
                    {item.price && (
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Price:</span>
                        <span className="font-medium">${(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    )}

                    {/* Notes */}
                    <div className="space-y-2">
                      <Label className="text-xs font-medium">Notes:</Label>
                      {expandedNotes === item.id ? (
                        <div className="space-y-2">
                          <Textarea
                            placeholder="Add notes about this selection..."
                            value={item.notes || ""}
                            onChange={(e) => handleNotesChange(item.id, e.target.value)}
                            className="text-sm"
                            rows={3}
                          />
                          <Button variant="outline" size="sm" onClick={() => setExpandedNotes(null)}>
                            Done
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedNotes(item.id)}
                          className="h-8 text-xs text-muted-foreground hover:text-foreground"
                        >
                          {item.notes ? "Edit notes" : "Add notes"}
                        </Button>
                      )}
                      {item.notes && expandedNotes !== item.id && (
                        <p className="text-xs text-muted-foreground bg-muted p-2 rounded text-pretty">{item.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t border-border pt-4 space-y-4">
              {getTotalPrice() > 0 && (
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total:</span>
                  <span className="font-bold text-lg">${getTotalPrice().toLocaleString()}</span>
                </div>
              )}

              <Separator />

              <div className="flex gap-2">
                <Button variant="outline" onClick={clearCart} className="flex-1 bg-transparent">
                  Clear All
                </Button>
                <Button className="flex-1">Save Selection</Button>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
