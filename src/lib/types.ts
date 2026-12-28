export type Product = {
  id: string
  category_id: string | null
  name: string
  slug: string
  barcode?: string | null
  description: string
  price: number
  compare_at_price: number | null
  image_urls: string[]
  stock_quantity: number
  featured: boolean
  active: boolean
}

export type Category = {
  id: string
  name: string
  slug: string
  description: string
  image_url: string
}

export type Address = {
  id: string
  recipient_name: string
  phone: string
  line1: string
  line2: string
  city: string
  region: string
  postal_code: string
  country: string
  is_default: boolean
}

export type Order = {
  id: string
  order_number: string
  user_id: string
  status: string
  payment_method: string
  delivery_date?: string | null
  subtotal: number
  total: number
  recipient_name: string
  phone: string
  address_line1: string
  address_line2: string
  city: string
  region: string
  postal_code: string
  country: string
  created_at: string
  order_items?: OrderItem[]
}

export type OrderItem = {
  id: string
  product_name: string
  product_barcode?: string
  product_image: string
  unit_price: number
  quantity: number
  line_total: number
  products?: { barcode: string | null } | null
}

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const

export function formatStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price)
}

export function formatDeliveryDate(date: string | null | undefined) {
  if (!date) return 'Awaiting scheduling'
  const parsed = new Date(`${date}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return date
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}
