"use client"

import type React from "react"

import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react"
import { createClient } from "@/lib/supabase/client"

interface CartItem {
  id: string
  product_id: string
  product_name: string
  product_brand?: string
  product_option_code?: string
  selected_finish?: string
  quantity: number
  price?: number
  notes?: string
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  sessionId: string
}

type CartAction =
  | { type: "ADD_ITEM"; payload: Omit<CartItem, "id"> }
  | { type: "REMOVE_ITEM"; payload: string }
  | { type: "UPDATE_QUANTITY"; payload: { id: string; quantity: number } }
  | { type: "UPDATE_FINISH"; payload: { id: string; finish: string } }
  | { type: "UPDATE_NOTES"; payload: { id: string; notes: string } }
  | { type: "CLEAR_CART" }
  | { type: "TOGGLE_CART" }
  | { type: "SET_CART_OPEN"; payload: boolean }
  | { type: "LOAD_CART"; payload: CartItem[] }

const CartContext = createContext<{
  state: CartState
  dispatch: React.Dispatch<CartAction>
  addToCart: (product: any, finish?: string, quantity?: number) => void
  removeFromCart: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  updateFinish: (itemId: string, finish: string) => void
  updateNotes: (itemId: string, notes: string) => void
  clearCart: () => void
  toggleCart: () => void
  setCartOpen: (open: boolean) => void
  getTotalItems: () => number
  getTotalPrice: () => number
} | null>(null)

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.product_id === action.payload.product_id && item.selected_finish === action.payload.selected_finish,
      )

      if (existingItemIndex >= 0) {
        const updatedItems = [...state.items]
        updatedItems[existingItemIndex].quantity += action.payload.quantity
        return { ...state, items: updatedItems }
      }

      const newItem: CartItem = {
        id: crypto.randomUUID(),
        ...action.payload,
      }

      return { ...state, items: [...state.items, newItem] }
    }

    case "REMOVE_ITEM":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      }

    case "UPDATE_QUANTITY":
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload.id ? { ...item, quantity: Math.max(0, action.payload.quantity) } : item,
          )
          .filter((item) => item.quantity > 0),
      }

    case "UPDATE_FINISH":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, selected_finish: action.payload.finish } : item,
        ),
      }

    case "UPDATE_NOTES":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload.id ? { ...item, notes: action.payload.notes } : item,
        ),
      }

    case "CLEAR_CART":
      return { ...state, items: [] }

    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen }

    case "SET_CART_OPEN":
      return { ...state, isOpen: action.payload }

    case "LOAD_CART":
      return { ...state, items: action.payload }

    default:
      return state
  }
}

// Generate or retrieve session ID
function getSessionId(): string {
  if (typeof window === "undefined") return ""

  let sessionId = localStorage.getItem("adair_session_id")
  if (!sessionId) {
    sessionId = crypto.randomUUID()
    localStorage.setItem("adair_session_id", sessionId)
  }
  return sessionId
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    isOpen: false,
    sessionId: getSessionId(),
  })

  const supabase = createClient()

  // Load cart from database on mount
  useEffect(() => {
    if (state.sessionId) {
      loadCartFromDatabase()
    }
  }, [state.sessionId])

  // Save cart to database whenever items change
  useEffect(() => {
    if (state.sessionId && state.items.length >= 0) {
      saveCartToDatabase()
    }
  }, [state.items, state.sessionId])

  const loadCartFromDatabase = async () => {
    try {
      const { data, error } = await supabase
        .from("user_selections")
        .select(`
          id,
          product_id,
          selected_finish,
          quantity,
          notes,
          products (
            name,
            brand,
            option_code,
            price
          )
        `)
        .eq("session_id", state.sessionId)

      if (error) throw error

      const cartItems: CartItem[] =
        data?.map((item) => ({
          id: item.id,
          product_id: item.product_id,
          product_name: item.products?.name || "Unknown Product",
          product_brand: item.products?.brand,
          product_option_code: item.products?.option_code,
          selected_finish: item.selected_finish,
          quantity: item.quantity,
          price: item.products?.price,
          notes: item.notes,
        })) || []

      dispatch({ type: "LOAD_CART", payload: cartItems })
    } catch (error) {
      console.error("Error loading cart:", error)
    }
  }

  const saveCartToDatabase = async () => {
    try {
      // Clear existing selections for this session
      await supabase.from("user_selections").delete().eq("session_id", state.sessionId)

      // Insert current cart items
      if (state.items.length > 0) {
        const { error } = await supabase.from("user_selections").insert(
          state.items.map((item) => ({
            session_id: state.sessionId,
            product_id: item.product_id,
            selected_finish: item.selected_finish,
            quantity: item.quantity,
            notes: item.notes,
          })),
        )

        if (error) throw error
      }
    } catch (error) {
      console.error("Error saving cart:", error)
    }
  }

  const addToCart = (product: any, finish?: string, quantity = 1) => {
    dispatch({
      type: "ADD_ITEM",
      payload: {
        product_id: product.id,
        product_name: product.name,
        product_brand: product.brand,
        product_option_code: product.option_code,
        selected_finish: finish,
        quantity,
        price: product.price,
      },
    })
  }

  const removeFromCart = (itemId: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: itemId })
  }

  const updateQuantity = (itemId: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id: itemId, quantity } })
  }

  const updateFinish = (itemId: string, finish: string) => {
    dispatch({ type: "UPDATE_FINISH", payload: { id: itemId, finish } })
  }

  const updateNotes = (itemId: string, notes: string) => {
    dispatch({ type: "UPDATE_NOTES", payload: { id: itemId, notes } })
  }

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" })
  }

  const toggleCart = () => {
    dispatch({ type: "TOGGLE_CART" })
  }

  const setCartOpen = (open: boolean) => {
    dispatch({ type: "SET_CART_OPEN", payload: open })
  }

  const getTotalItems = () => {
    return state.items.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalPrice = () => {
    return state.items.reduce((total, item) => {
      return total + (item.price || 0) * item.quantity
    }, 0)
  }

  return (
    <CartContext.Provider
      value={{
        state,
        dispatch,
        addToCart,
        removeFromCart,
        updateQuantity,
        updateFinish,
        updateNotes,
        clearCart,
        toggleCart,
        setCartOpen,
        getTotalItems,
        getTotalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
