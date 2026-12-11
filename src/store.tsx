import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { products, type Product } from './data'

export type CartLine = { productId: number; size: string; color: string; qty: number }
export type CartItem = CartLine & { product: Product; key: string }

export const FREE_SHIPPING = 499
export const COUPONS: Record<string, number> = { SELENA10: 0.1, BEMVINDA: 0.15 }

export const formatPrice = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const normalizeText = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const lineKey = (line: Pick<CartLine, 'productId' | 'size' | 'color'>) => `${line.productId}-${line.size}-${line.color}`

function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) as T : initial
    } catch {
      return initial
    }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)) }, [key, value])
  return [value, setValue] as const
}

/* ---------- Rotas por hash: #/loja?categoria=Vestidos ---------- */
export type Route = { path: string[]; params: URLSearchParams }

const parseHash = (): Route => {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?')
  return { path: path.split('/').filter(Boolean).map(decodeURIComponent), params: new URLSearchParams(query) }
}

export const navigate = (to: string) => { window.location.hash = to }

export function useRoute() {
  const [route, setRoute] = useState(parseHash)
  useEffect(() => {
    // Cada página começa do topo, inclusive ao recarregar.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo({ top: 0 })
    const onChange = () => { setRoute(parseHash()); window.scrollTo({ top: 0, behavior: 'instant' }) }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}

/* ---------- Loja: sacola, favoritos, avisos ---------- */
type StoreValue = {
  cart: CartItem[]
  cartCount: number
  subtotal: number
  addToCart: (product: Product, size: string, color: string, qty?: number) => void
  updateQty: (key: string, qty: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void
  favorites: number[]
  toggleFavorite: (id: number) => void
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  toast: string | null
  showToast: (message: string) => void
  coupon: string | null
  setCoupon: (coupon: string | null) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = usePersistentState<CartLine[]>('selena:cart', [])
  const [favorites, setFavorites] = usePersistentState<number[]>('selena:favorites', [])
  const [coupon, setCoupon] = usePersistentState<string | null>('selena:coupon', null)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(timer)
  }, [toast])

  const cart = useMemo(() => lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId)
    return product ? [{ ...line, product, key: lineKey(line) }] : []
  }), [lines])

  const addToCart = useCallback((product: Product, size: string, color: string, qty = 1) => {
    setLines((current) => {
      const key = lineKey({ productId: product.id, size, color })
      const existing = current.find((line) => lineKey(line) === key)
      if (existing) return current.map((line) => lineKey(line) === key ? { ...line, qty: Math.min(line.qty + qty, 10) } : line)
      return [...current, { productId: product.id, size, color, qty }]
    })
    setCartOpen(true)
  }, [setLines])

  const value: StoreValue = {
    cart,
    cartCount: cart.reduce((sum, item) => sum + item.qty, 0),
    subtotal: cart.reduce((sum, item) => sum + item.qty * item.product.price, 0),
    addToCart,
    updateQty: (key, qty) => setLines((current) => current.map((line) => lineKey(line) === key ? { ...line, qty: Math.max(1, Math.min(qty, 10)) } : line)),
    removeFromCart: (key) => setLines((current) => current.filter((line) => lineKey(line) !== key)),
    clearCart: () => { setLines([]); setCoupon(null) },
    favorites,
    toggleFavorite: (id) => {
      const isFavorite = favorites.includes(id)
      setFavorites(isFavorite ? favorites.filter((item) => item !== id) : [...favorites, id])
      setToast(isFavorite ? 'Removido dos favoritos' : 'Adicionado aos favoritos ♡')
    },
    cartOpen,
    setCartOpen,
    toast,
    showToast: setToast,
    coupon,
    setCoupon,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore precisa estar dentro de <StoreProvider>')
  return store
}
