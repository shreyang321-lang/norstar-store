import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, Bell, Box, CalendarDays, Check,
  CircleUserRound, CreditCard, Heart, LoaderCircle, LockKeyhole, LogOut, Menu, Minus,
  MapPin, PackageCheck, Phone, Plus, RefreshCw, ScanLine, Search, ShieldCheck, ShoppingBag, SlidersHorizontal,
  Sparkles, Trash2, Truck, X,
} from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { formatDeliveryDate, formatPrice, formatStatus, ORDER_STATUSES } from './lib/types'
import type { Address, Category, Order, Product } from './lib/types'

type Notice = { kind: 'success' | 'error'; text: string }

const demoImage = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85'

const demoCategories: Category[] = [
  { id: 'demo-electronics', name: 'Electronics', slug: 'electronics', description: 'Everyday audio, accessories, and smart devices.', image_url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-mobiles-computers', name: 'Mobiles & computers', slug: 'mobiles-computers', description: 'Phones, computing, and useful accessories.', image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-mens-fashion', name: "Men's fashion", slug: 'mens-fashion', description: 'Everyday clothing, shoes, and accessories.', image_url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-womens-fashion', name: "Women's fashion", slug: 'womens-fashion', description: 'Clothing, bags, shoes, and jewellery.', image_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-home-appliances', name: 'Home appliances', slug: 'home-appliances', description: 'Useful appliances for everyday home life.', image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-kitchen', name: 'Kitchen', slug: 'kitchen', description: 'Helpful kitchen and dining essentials.', image_url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-home-decor', name: 'Home & decor', slug: 'home-decor', description: 'Comfort and character for your home.', image_url: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-beauty-care', name: 'Beauty & care', slug: 'beauty-care', description: 'Daily personal care and beauty essentials.', image_url: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-sports-fitness', name: 'Sports & fitness', slug: 'sports-fitness', description: 'Gear for movement, training, and play.', image_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-kids-books-more', name: 'Kids, books & more', slug: 'kids-books-more', description: 'Toys, stationery, reading, and travel finds.', image_url: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=85' },
  { id: 'demo-gifts', name: 'Gifts & more', slug: 'gifts', description: 'Good finds for every day and every occasion.', image_url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85' },
]

const demoCategoryImages = Object.fromEntries(demoCategories.map((category) => [category.id, category.image_url])) as Record<string, string>
const legacyDemoProducts: Product[] = [
  { id: 'demo-1', category_id: 'demo-mens-fashion', name: 'Classic Linen Shirt', slug: 'classic-linen-shirt', description: 'A light, easy shirt for everyday wear.', price: 1899, compare_at_price: 2499, image_urls: ['https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85'], stock_quantity: 18, featured: true, active: true },
  { id: 'demo-2', category_id: 'demo-home-decor', name: 'Handmade Ceramic Vase', slug: 'handmade-ceramic-vase', description: 'A softly textured vase made for fresh or dried stems.', price: 1299, compare_at_price: null, image_urls: ['https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85'], stock_quantity: 3, featured: true, active: true },
  { id: 'demo-3', category_id: 'demo-electronics', name: 'Minimal Leather Watch', slug: 'minimal-leather-watch', description: 'Clean lines and a timeless leather strap.', price: 2999, compare_at_price: 3499, image_urls: ['https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=900&q=85'], stock_quantity: 8, featured: true, active: true },
  { id: 'demo-4', category_id: 'demo-gifts', name: 'Everyday Canvas Tote', slug: 'everyday-canvas-tote', description: 'A practical tote for work, weekends, and errands.', price: 999, compare_at_price: null, image_urls: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85'], stock_quantity: 24, featured: true, active: true },
]

const listedCatalog: Array<[string, string, number]> = [
  ['demo-electronics', 'Wireless earbuds', 999], ['demo-electronics', 'Neckband', 799], ['demo-electronics', 'Smartwatch', 1499], ['demo-electronics', 'Power bank', 899], ['demo-electronics', 'Bluetooth speaker', 1199], ['demo-electronics', 'Wired earphones', 299], ['demo-electronics', 'Fast charger', 499], ['demo-electronics', 'USB-C cable', 199], ['demo-electronics', 'Wireless mouse', 399], ['demo-electronics', 'Keyboard', 599],
  ['demo-mobiles-computers', 'Budget 5G phone', 11999], ['demo-mobiles-computers', 'Back cover', 199], ['demo-mobiles-computers', 'Tempered glass', 149], ['demo-mobiles-computers', 'Tablet', 13999], ['demo-mobiles-computers', 'Basic laptop', 32999], ['demo-mobiles-computers', 'Pen drive 64 GB', 449], ['demo-mobiles-computers', 'Memory card 128 GB', 899], ['demo-mobiles-computers', 'Wi-Fi router', 1299], ['demo-mobiles-computers', 'Laptop stand', 499], ['demo-mobiles-computers', 'Phone holder', 249],
  ['demo-mens-fashion', 'T-shirt', 349], ['demo-mens-fashion', 'Casual shirt', 549], ['demo-mens-fashion', 'Jeans', 799], ['demo-mens-fashion', 'Track pants', 449], ['demo-mens-fashion', 'Hoodie', 699], ['demo-mens-fashion', 'Kurta', 599], ['demo-mens-fashion', 'Sports shoes', 999], ['demo-mens-fashion', 'Sandals', 499], ['demo-mens-fashion', 'Leather belt', 299], ['demo-mens-fashion', 'Wallet', 349],
  ['demo-womens-fashion', 'Saree', 699], ['demo-womens-fashion', 'Kurti', 449], ['demo-womens-fashion', 'Kurta set', 999], ['demo-womens-fashion', 'Leggings', 299], ['demo-womens-fashion', 'Top', 349], ['demo-womens-fashion', 'Jeans', 699], ['demo-womens-fashion', 'Handbag', 599], ['demo-womens-fashion', 'Flat sandals', 399], ['demo-womens-fashion', 'Jewellery set', 299], ['demo-womens-fashion', 'Dupatta', 249],
  ['demo-home-appliances', 'Mixer grinder', 2499], ['demo-home-appliances', 'Electric kettle', 699], ['demo-home-appliances', 'Steam iron', 899], ['demo-home-appliances', 'Induction cooktop', 1999], ['demo-home-appliances', 'Room heater', 1499], ['demo-home-appliances', 'Ceiling fan', 1699], ['demo-home-appliances', 'Water purifier', 7999], ['demo-home-appliances', 'Air fryer', 3999], ['demo-home-appliances', 'Sandwich maker', 899], ['demo-home-appliances', 'Vacuum cleaner', 3499],
  ['demo-kitchen', 'Pressure cooker', 1299], ['demo-kitchen', 'Non-stick pan set', 999], ['demo-kitchen', 'Water bottle set', 399], ['demo-kitchen', 'Lunch box', 449], ['demo-kitchen', 'Storage containers', 499], ['demo-kitchen', 'Dinner set', 1499], ['demo-kitchen', 'Knife set', 299], ['demo-kitchen', 'Vegetable chopper', 249], ['demo-kitchen', 'Spice rack', 399], ['demo-kitchen', 'Coffee mugs', 349],
  ['demo-home-decor', 'Double bedsheet', 499], ['demo-home-decor', 'Blanket', 899], ['demo-home-decor', 'Pillow set', 449], ['demo-home-decor', 'Curtains', 599], ['demo-home-decor', 'Wall clock', 399], ['demo-home-decor', 'LED string lights', 199], ['demo-home-decor', 'Doormat', 199], ['demo-home-decor', 'Wall stickers', 249], ['demo-home-decor', 'Study table', 1999], ['demo-home-decor', 'Office chair', 3499],
  ['demo-beauty-care', 'Face wash', 199], ['demo-beauty-care', 'Sunscreen', 399], ['demo-beauty-care', 'Shampoo', 349], ['demo-beauty-care', 'Body lotion', 299], ['demo-beauty-care', 'Lipstick', 249], ['demo-beauty-care', 'Perfume', 499], ['demo-beauty-care', 'Beard trimmer', 899], ['demo-beauty-care', 'Hair dryer', 699], ['demo-beauty-care', 'Hair straightener', 999], ['demo-beauty-care', 'Makeup kit', 599],
  ['demo-sports-fitness', 'Yoga mat', 449], ['demo-sports-fitness', 'Dumbbell set', 999], ['demo-sports-fitness', 'Skipping rope', 149], ['demo-sports-fitness', 'Cricket bat', 899], ['demo-sports-fitness', 'Football', 499], ['demo-sports-fitness', 'Badminton set', 599], ['demo-sports-fitness', 'Resistance bands', 299], ['demo-sports-fitness', 'Bicycle', 6999], ['demo-sports-fitness', 'Gym bag', 449], ['demo-sports-fitness', 'Fitness band', 1299],
  ['demo-kids-books-more', 'School backpack', 599], ['demo-kids-books-more', 'Building blocks', 399], ['demo-kids-books-more', 'Remote control car', 699], ['demo-kids-books-more', 'Soft toy', 349], ['demo-kids-books-more', 'Board game', 299], ['demo-kids-books-more', 'Notebook pack', 249], ['demo-kids-books-more', 'Pen set', 149], ['demo-kids-books-more', 'Paperback novel', 299], ['demo-kids-books-more', 'Baby diapers', 699], ['demo-kids-books-more', 'Trolley suitcase', 1999],
]

const listedDemoProducts: Product[] = listedCatalog.map(([categoryId, name, price], index) => {
  const category = demoCategories.find((entry) => entry.id === categoryId)
  const slugPart = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  const categorySlug = category?.slug ?? 'product'
  return {
    id: `demo-listed-${index + 1}`,
    category_id: categoryId,
    name,
    slug: `${categorySlug}-${slugPart}`,
    description: `${name} at an estimated sample price. Product details, availability, and final price should be confirmed before purchase.`,
    price,
    compare_at_price: null,
    image_urls: [demoCategoryImages[categoryId] || demoImage],
    stock_quantity: 10,
    featured: index < 8,
    active: true,
  }
})

const demoProducts: Product[] = [...listedDemoProducts, ...legacyDemoProducts]

type GuestCartItem = { product_id: string; quantity: number }
type StoredGuestOrder = { order: Order; accessToken: string }
type CheckoutAddress = Pick<Address, 'recipient_name' | 'phone' | 'line1' | 'line2' | 'city' | 'region' | 'postal_code' | 'country'>

const guestCartKey = 'norstar-guest-cart'
const guestOrdersKey = 'norstar-guest-orders'

function readGuestCart(): GuestCartItem[] {
  const saved = window.localStorage.getItem(guestCartKey)
  if (!saved) return []
  try {
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.every((item) =>
      item && typeof item.product_id === 'string' && Number.isInteger(item.quantity) && item.quantity > 0
    )) return parsed as GuestCartItem[]
    throw new Error('Stored guest cart has an invalid format.')
  } catch (error) {
    console.error('Unable to read the saved guest cart.', error)
    return []
  }
}

function readGuestOrders(): StoredGuestOrder[] {
  const saved = window.localStorage.getItem(guestOrdersKey)
  if (!saved) return []
  try {
    const parsed: unknown = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.every((item) =>
      item && item.order && typeof item.order.order_number === 'string' && typeof item.accessToken === 'string'
    )) return parsed as StoredGuestOrder[]
    throw new Error('Stored guest orders have an invalid format.')
  } catch (error) {
    console.error('Unable to read saved guest orders.', error)
    return []
  }
}

function saveGuestOrder(order: Order, accessToken: string) {
  const guestOrders = readGuestOrders()
  window.localStorage.setItem(guestOrdersKey, JSON.stringify([{ order, accessToken }, ...guestOrders]))
  window.dispatchEvent(new Event('norstar-orders-updated'))
}

function updateGuestOrder(orderId: string, updates: Partial<Pick<Order, 'status' | 'delivery_date'>>) {
  const guestOrders = readGuestOrders()
  const updatedOrders = guestOrders.map((entry) =>
    entry.order.id === orderId || entry.order.order_number === orderId
      ? { ...entry, order: { ...entry.order, ...updates } }
      : entry
  )
  window.localStorage.setItem(guestOrdersKey, JSON.stringify(updatedOrders))
  window.dispatchEvent(new Event('norstar-orders-updated'))
}

function saveGuestCart(items: GuestCartItem[]) {
  window.localStorage.setItem(guestCartKey, JSON.stringify(items))
  window.dispatchEvent(new Event('norstar-cart-updated'))
}

function addGuestCartItem(productId: string, quantity: number) {
  const items = readGuestCart()
  const existing = items.find((item) => item.product_id === productId)
  if (existing) existing.quantity += quantity
  else items.push({ product_id: productId, quantity })
  saveGuestCart(items)
}

function createTrackingToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function localDateValue(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function getDueGuestOrders() {
  const todayDate = localDateValue(new Date())
  return readGuestOrders().map((entry) => entry.order)
    .filter((order) => order.status === 'out_for_delivery' && Boolean(order.delivery_date) && (order.delivery_date ?? '') <= todayDate)
    .sort((a, b) => (a.delivery_date ?? '').localeCompare(b.delivery_date ?? ''))
}

function useSession() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  return { user, loading, setUser }
}

function App() {
  const session = useSession()
  const location = useLocation()
  const [notice, setNotice] = useState<Notice | null>(null)
  const [cartCount, setCartCount] = useState(0)
  const client = supabase
  const isStaffRoute = location.pathname.startsWith('/admin') || location.pathname === '/delivery'

  const refreshCart = useCallback(async () => {
    if (!client || !session.user) {
      setCartCount(readGuestCart().reduce((sum, item) => sum + item.quantity, 0))
      return
    }
    const { data, error } = await client.from('cart_items').select('quantity').eq('user_id', session.user.id)
    if (error) setNotice({ kind: 'error', text: error.message })
    else setCartCount((data ?? []).reduce((sum, item) => sum + item.quantity, 0))
  }, [client, session.user])

  useEffect(() => {
    void refreshCart()
  }, [refreshCart])

  useEffect(() => {
    const onCartUpdate = () => void refreshCart()
    window.addEventListener('norstar-cart-updated', onCartUpdate)
    return () => window.removeEventListener('norstar-cart-updated', onCartUpdate)
  }, [refreshCart])

  const notify = useCallback((kind: Notice['kind'], text: string) => {
    setNotice({ kind, text })
    window.setTimeout(() => setNotice(null), 4200)
  }, [])

  if (session.loading) return <LoadingScreen />

  return (
    <>
      {!isStaffRoute && <Header user={session.user} cartCount={cartCount} signOut={async () => {
        if (!client) return
        const { error } = await client.auth.signOut()
        notify(error ? 'error' : 'success', error?.message ?? 'You have been signed out.')
      }} />}
      {notice && <div className={`toast ${notice.kind}`} role="status">{notice.kind === 'success' ? <Check size={17} /> : <X size={17} />}{notice.text}</div>}
      <main>
        <Routes>
          <Route path="/" element={<Home notify={notify} />} />
          <Route path="/products" element={<ProductsPage notify={notify} />} />
          <Route path="/products/:slug" element={<ProductPage notify={notify} />} />
          <Route path="/login" element={<AuthPage mode="login" notify={notify} />} />
          <Route path="/register" element={<AuthPage mode="register" notify={notify} />} />
          <Route path="/cart" element={<CartPage notify={notify} />} />
          <Route path="/account" element={<AccountPage notify={notify} />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          <Route path="/admin" element={<AdminPage notify={notify} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isStaffRoute && <Footer />}
    </>
  )
}

function LoadingScreen() {
  return <div className="loading-screen"><LoaderCircle className="spin" size={30} /><span>Getting the store ready…</span></div>
}

function Logo({ inverse = false }: { inverse?: boolean }) {
  return <Link to="/" className={`brand ${inverse ? 'inverse' : ''}`} aria-label="NORSTAR home">
    <span className="brand-mark"><Sparkles size={18} strokeWidth={2.5} /></span>
    <span>NOR<span className="brand-light">STAR</span><small>Your Online Shopping Store</small></span>
  </Link>
}

function Header({ user, cartCount, signOut }: {
  user: { id: string; email?: string } | null
  cartCount: number
  signOut: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const submitSearch = (event: FormEvent) => {
    event.preventDefault()
    navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
    setMenuOpen(false)
  }
  return (
    <>
      <div className="topline marketplace-topline"><span>Delivering to <b>700007 Kolkata</b></span><span>Great deals on everyday essentials</span></div>
      <header className="site-header">
        <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <Logo />
        <form className="header-search" onSubmit={submitSearch}>
          <Search size={17} />
          <input aria-label="Search products" placeholder="Search NORSTAR" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button type="submit" aria-label="Submit search"><ArrowRight size={16} /></button>
        </form>
        <div className="header-actions">
          <Link className="cart-icon" to="/cart" aria-label={`Shopping cart, ${cartCount} items`}><ShoppingBag /><span className="cart-count">{cartCount}</span><b>Cart</b></Link>
        </div>
        {user && <button className="signout-link" onClick={signOut} title="Sign out"><LogOut size={15} /></button>}
      </header>
      <nav className={`marketplace-nav ${menuOpen ? 'open' : ''}`}>
        <NavLink to="/" onClick={() => setMenuOpen(false)}><Menu size={14} /> All</NavLink>
        <NavLink to="/products" onClick={() => setMenuOpen(false)}>Today&apos;s deals</NavLink>
        <NavLink to="/products?category=mens-fashion" onClick={() => setMenuOpen(false)}>Fashion</NavLink>
        <NavLink to="/products?category=kitchen" onClick={() => setMenuOpen(false)}>Home & kitchen</NavLink>
        <NavLink to="/products?category=electronics" onClick={() => setMenuOpen(false)}>Electronics</NavLink>
        <NavLink to="/products?category=kids-books-more" onClick={() => setMenuOpen(false)}>Kids & more</NavLink>
        <NavLink to="/orders" onClick={() => setMenuOpen(false)}>Track order</NavLink>
        <Link className="marketplace-promo" to="/products">New season sale <ArrowRight size={13} /></Link>
      </nav>
    </>
  )
}

function Footer() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><Logo inverse /><p>Good things, thoughtfully chosen.<br />Everyday essentials for wherever life takes you.</p></div>
      <div><h4>Explore</h4><Link to="/products">Shop all</Link><Link to="/#collections">Collections</Link><Link to="/orders">Track an order</Link></div>
      <div><h4>Here to help</h4><a href="mailto:hello@norstar.store">hello@norstar.store</a><span>Mon–Sat, 9am–6pm IST</span><span>Cash on Delivery available</span></div>
      <div className="footer-note"><ShieldCheck size={20} /><span>Secure checkout, thoughtful service, and easy order tracking.</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} NORSTAR. All rights reserved.</span><span>Made for everyday living.</span></div>
  </footer>
}

function Home({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const [featured, setFeatured] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!supabase) {
      setFeatured(demoProducts.filter((product) => product.featured).slice(0, 4))
      setCategories(demoCategories)
      setLoading(false)
      return
    }
    Promise.all([
      supabase.from('products').select('*').eq('active', true).eq('featured', true).limit(4),
      supabase.from('categories').select('*').order('name'),
    ]).then(([productsResult, categoriesResult]) => {
      if (productsResult.error) notify('error', productsResult.error.message)
      else setFeatured((productsResult.data ?? []) as Product[])
      if (categoriesResult.error) notify('error', categoriesResult.error.message)
      else setCategories((categoriesResult.data ?? []) as Category[])
    }).catch((error: unknown) => {
      notify('error', error instanceof Error ? error.message : 'Unable to load the storefront.')
    }).finally(() => setLoading(false))
  }, [notify])
  return <>
    <div className="marketplace-home">
      <section className="marketplace-hero">
        <div className="marketplace-hero-copy">
          <span className="marketplace-kicker">THE NORSTAR SALE</span>
          <h1>More of what you love.<br /><em>For less.</em></h1>
          <p>Fresh finds across fashion, home, accessories, and everyday essentials.</p>
          <Link className="button marketplace-hero-button" to="/products">Shop all deals <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="marketplace-category-cards">
        {(categories.length ? categories : demoCategories).slice(0, 4).map((category, index) => (
          <Link className="marketplace-category-card" to={`/products?category=${category.id}`} key={category.id}>
            <h2>{category.name}</h2>
            <div className="marketplace-card-image"><img src={category.image_url || categoryFallback(index)} alt={category.name} /></div>
            <span>Shop now <ArrowRight size={13} /></span>
          </Link>
        ))}
      </section>

      <section className="marketplace-deals">
        <div className="marketplace-section-title"><div><span>LIMITED TIME</span><h2>Today&apos;s top deals</h2></div><Link to="/products">See all deals <ArrowRight size={14} /></Link></div><p className="marketplace-estimate-note">Prices are rough estimates, not live marketplace prices.</p>
        {loading ? <InlineLoading /> : <div className="marketplace-deal-grid">{(featured.length ? featured : demoProducts).map((product) => (
          <article className="marketplace-deal-card" key={product.id}>
            <Link to={`/products/${product.slug}`} className="marketplace-deal-image"><img src={product.image_urls?.[0] || demoImage} alt={product.name} />{product.compare_at_price && <span>{Math.round((1 - product.price / product.compare_at_price) * 100)}% off</span>}</Link>
            <Link to={`/products/${product.slug}`} className="marketplace-deal-name">{product.name}</Link>
            <div className="marketplace-deal-price"><b>{formatPrice(product.price)}</b>{product.compare_at_price && <del>{formatPrice(product.compare_at_price)}</del>}</div>
            <small>{product.stock_quantity > 0 ? 'Free delivery available' : 'Currently unavailable'}</small>
          </article>
        ))}</div>}
      </section>

      <section className="marketplace-promo-grid">
        <Link to="/products?category=womens-fashion" className="marketplace-promo-card promo-fashion"><div><span>NEW SEASON</span><h2>Fresh looks for every day</h2><b>Explore fashion <ArrowRight size={14} /></b></div></Link>
        <Link to="/products?category=home-decor" className="marketplace-promo-card promo-home"><div><span>HOME EDIT</span><h2>Make room for good finds</h2><b>Explore home <ArrowRight size={14} /></b></div></Link>
      </section>

      <section className="marketplace-benefits">
        <div><Truck /><span><b>Fast delivery</b><small>At your doorstep</small></span></div>
        <div><ShieldCheck /><span><b>Secure shopping</b><small>Safe and protected</small></span></div>
        <div><CreditCard /><span><b>Cash on Delivery</b><small>Pay when it arrives</small></span></div>
        <div><Heart /><span><b>Carefully selected</b><small>Good finds, every day</small></span></div>
      </section>
    </div>
  </>
}

function categoryFallback(index: number) {
  return [
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85',
  ][index % 4]
}

function ProductGrid({ products, notify }: { products: Product[]; notify: (kind: Notice['kind'], text: string) => void }) {
  return <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} notify={notify} />)}</div>
}

function ProductCard({ product, notify }: { product: Product; notify: (kind: Notice['kind'], text: string) => void }) {
  const [adding, setAdding] = useState(false)
  const add = async () => {
    if (!supabase) {
      addGuestCartItem(product.id, 1)
      notify('success', `${product.name} added to your cart.`)
      return
    }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      addGuestCartItem(product.id, 1)
      notify('success', `${product.name} added to your cart.`)
      return
    }
    setAdding(true)
    const { data: existing, error: lookupError } = await supabase.from('cart_items').select('id,quantity').eq('user_id', user.id).eq('product_id', product.id).maybeSingle()
    if (!lookupError && existing && existing.quantity >= product.stock_quantity) {
      setAdding(false)
      notify('error', `Only ${product.stock_quantity} available.`)
      return
    }
    const result = lookupError ? { error: lookupError } : existing
      ? await supabase.from('cart_items').update({ quantity: existing.quantity + 1 }).eq('id', existing.id)
      : await supabase.from('cart_items').insert({ user_id: user.id, product_id: product.id, quantity: 1 })
    setAdding(false)
    if (result.error) notify('error', result.error.message)
    else {
      window.dispatchEvent(new Event('norstar-cart-updated'))
      notify('success', `${product.name} added to your bag.`)
    }
  }
  const image = product.image_urls?.[0] || demoImage
  return <article className="product-card">
    <Link to={`/products/${product.slug}`} className="product-image"><img src={image} alt={product.name} loading="lazy" />
      {product.featured && <span className="product-badge">NORSTAR PICK</span>}
      {product.stock_quantity < 1 && <span className="sold-badge">Sold out</span>}
      <button className="quick-add" onClick={(event) => { event.preventDefault(); void add() }} aria-label={`Add ${product.name} to cart`} disabled={adding || product.stock_quantity < 1}>{adding ? <LoaderCircle size={17} className="spin" /> : <Plus size={19} />}</button>
    </Link>
    <div className="product-info"><Link to={`/products/${product.slug}`} className="product-name">{product.name}</Link>
      <div className="product-price"><strong>{formatPrice(product.price)}</strong>{product.compare_at_price && <del>{formatPrice(product.compare_at_price)}</del>}</div>
      {product.stock_quantity > 0 && product.stock_quantity < 5 && <small className="stock-hint">Only {product.stock_quantity} left</small>}
    </div>
  </article>
}

function ProductsPage({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const categoryId = params.get('category') ?? ''
  const [query, setQuery] = useState(search)
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('newest')
  const [maxPrice, setMaxPrice] = useState('')
  useEffect(() => setQuery(search), [search])
  useEffect(() => {
    const client = supabase
    if (!client) {
      setCategories(demoCategories)
      let demo = demoProducts.filter((product) => product.active)
      const selectedCategory = demoCategories.find((category) => category.id === categoryId || category.slug === categoryId)
      if (categoryId) demo = demo.filter((product) => product.category_id === (selectedCategory?.id ?? categoryId))
      if (search.trim()) demo = demo.filter((product) => product.name.toLowerCase().includes(search.trim().toLowerCase()))
      if (maxPrice) demo = demo.filter((product) => product.price <= Number(maxPrice))
      if (sort === 'price-low') demo = [...demo].sort((a, b) => a.price - b.price)
      if (sort === 'price-high') demo = [...demo].sort((a, b) => b.price - a.price)
      setProducts(demo)
      setLoading(false)
      return
    }
    setLoading(true)
    const loadProducts = async () => {
      const categoryResult = await client.from('categories').select('*').order('name')
      if (categoryResult.error) notify('error', categoryResult.error.message)
      else setCategories((categoryResult.data ?? []) as Category[])
      let request = client.from('products').select('*').eq('active', true)
      if (categoryId) {
        const category = (categoryResult.data ?? []).find((entry) => entry.id === categoryId || entry.slug === categoryId)
        request = request.eq('category_id', category?.id ?? categoryId)
      }
      if (search.trim()) request = request.ilike('name', `%${search.trim()}%`)
      if (maxPrice) request = request.lte('price', Number(maxPrice))
      request = sort === 'price-low' ? request.order('price') : sort === 'price-high' ? request.order('price', { ascending: false }) : request.order('created_at', { ascending: false })
      const result = await request
      if (result.error) notify('error', result.error.message)
      else setProducts((result.data ?? []) as Product[])
    }
    loadProducts().catch((error: unknown) => {
      notify('error', error instanceof Error ? error.message : 'Unable to load products.')
    }).finally(() => setLoading(false))
  }, [categoryId, search, sort, maxPrice, notify])
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = new URLSearchParams(params)
    query.trim() ? next.set('q', query.trim()) : next.delete('q')
    setParams(next)
  }
  return <div className="page-wrap">
    <div className="page-title"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Shop all</span></div><span className="eyebrow">THE NORSTAR SHOP</span><h1>Find your next favorite.</h1><p>Thoughtful finds and everyday essentials, all in one place.</p></div>
    <div className="shop-tools">
      <form className="shop-search" onSubmit={submit}><Search size={18} /><input placeholder="What are you looking for?" value={query} onChange={(e) => setQuery(e.target.value)} /><button className="button button-primary" type="submit">Search</button></form>
      <div className="filters">
        <label><SlidersHorizontal size={17} /><select value={categoryId} onChange={(e) => { const next = new URLSearchParams(params); e.target.value ? next.set('category', e.target.value) : next.delete('category'); setParams(next) }}><option value="">All collections</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
        <label><ArrowDownWideNarrow size={17} /><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
        <label className="price-filter"><span>Up to ₹</span><input aria-label="Maximum price" type="number" min="0" placeholder="Any price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} /></label>
      </div>
    </div>
    <div className="price-estimate-note">Prices are rough estimates, not live marketplace prices.</div>
    <div className="results-line"><span>{loading ? 'Finding good things…' : `${products.length} ${products.length === 1 ? 'find' : 'finds'} to love`}</span>{search && <button onClick={() => { setParams({}); setQuery('') }}>Clear search <X size={14} /></button>}</div>
    {loading ? <InlineLoading /> : products.length ? <ProductGrid products={products} notify={notify} /> : <EmptyState title="No finds just yet" text="Try a different search or explore all products." action={<button className="button button-primary" onClick={() => { setParams({}); setMaxPrice('') }}>Clear filters</button>} />}
  </div>
}

function ProductPage({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const { slug } = useParams()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  useEffect(() => {
    setLoading(true)
    if (!slug) {
      setProduct(null)
      setLoading(false)
      return
    }
    if (!supabase) {
      setProduct(demoProducts.find((item) => item.slug === slug) ?? null)
      setLoading(false)
      return
    }
    Promise.resolve(supabase.from('products').select('*').eq('slug', slug).eq('active', true).maybeSingle()).then(({ data, error }) => {
      if (error) notify('error', error.message)
      setProduct(data as Product | null)
    }).catch((error: unknown) => {
      notify('error', error instanceof Error ? error.message : 'Unable to load this product.')
      setProduct(null)
    }).finally(() => setLoading(false))
  }, [slug, notify])
  if (loading) return <div className="page-wrap"><InlineLoading /></div>
  if (!product) return <div className="page-wrap"><EmptyState title="We couldn't find that one" text="It may have moved on. Take a look at the rest of the shop." action={<Link className="button button-primary" to="/products">Back to the shop</Link>} /></div>
  return <div className="page-wrap product-detail-wrap">
    <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/products">Shop</Link><span>/</span><span>{product.name}</span></div>
    <div className="product-detail">
      <div className="detail-image"><img src={product.image_urls?.[0] || demoImage} alt={product.name} />{product.image_urls?.length > 1 && <div className="detail-thumbnails">{product.image_urls.map((image, index) => <img src={image} alt={`${product.name} view ${index + 1}`} key={image} />)}</div>}</div>
      <div className="detail-copy"><span className="eyebrow">THOUGHTFULLY CHOSEN</span><h1>{product.name}</h1><div className="detail-price">{formatPrice(product.price)}{product.compare_at_price && <del>{formatPrice(product.compare_at_price)}</del>}</div><small className="detail-estimate-note">Estimated sample price · not live marketplace pricing</small>
        <p>{product.description || 'A little something special for everyday. Thoughtfully chosen and ready to make itself at home.'}</p>
        <div className="detail-stock">{product.stock_quantity > 0 ? <><span className="stock-dot" /> In stock — {product.stock_quantity} available</> : <span className="out-of-stock">Currently out of stock</span>}</div>
        {product.stock_quantity > 0 && <div className="purchase-row"><div className="quantity-picker"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity"><Minus size={16} /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))} aria-label="Increase quantity"><Plus size={16} /></button></div><AddToCartButton product={product} quantity={quantity} notify={notify} /><BuyNowButton product={product} quantity={quantity} notify={notify} /></div>}
        <div className="detail-perks"><span><ShieldCheck size={18} /> Secure checkout</span><span><CreditCard size={18} /> Pay on delivery</span><span><Truck size={18} /> Carefully delivered</span></div>
        <div className="detail-note"><Heart size={17} /> Selected with care, for the things you do every day.</div>
      </div>
    </div>
    <section className="detail-description"><h2>A good thing, indeed.</h2><p>{product.description || 'At NORSTAR, we believe everyday essentials should bring a little more joy. This thoughtful find is selected for quality, usefulness, and the pleasure of making it yours.'}</p></section>
  </div>
}

function AddToCartButton({ product, quantity, notify }: {
  product: Product; quantity: number; notify: (kind: Notice['kind'], text: string) => void
}) {
  const [loading, setLoading] = useState(false)
  const add = async () => {
    setLoading(true)
    if (!supabase) {
      addGuestCartItem(product.id, quantity)
      setLoading(false)
      notify('success', 'Added to your cart.')
      return
    }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      addGuestCartItem(product.id, quantity)
      setLoading(false)
      notify('success', 'Added to your cart.')
      return
    }
    const { data: existing, error: readError } = await supabase.from('cart_items').select('id,quantity').eq('user_id', user.id).eq('product_id', product.id).maybeSingle()
    const result = readError ? { error: readError } : existing
      ? await supabase.from('cart_items').update({ quantity: Math.min(product.stock_quantity, existing.quantity + quantity) }).eq('id', existing.id)
      : await supabase.from('cart_items').insert({ user_id: user.id, product_id: product.id, quantity })
    setLoading(false)
    if (result.error) notify('error', result.error.message)
    else { window.dispatchEvent(new Event('norstar-cart-updated')); notify('success', 'Added to your cart.') }
  }
  return <button className="button button-primary add-cart-button" disabled={loading || !product.stock_quantity} onClick={() => void add()}>{loading ? <LoaderCircle className="spin" size={17} /> : <ShoppingBag size={17} />} Add to cart</button>
}

function BuyNowButton({ product, quantity, notify }: {
  product: Product; quantity: number; notify: (kind: Notice['kind'], text: string) => void
}) {
  const navigate = useNavigate()
  const buyNow = async () => {
    if (!supabase) {
      addGuestCartItem(product.id, quantity)
      navigate('/cart')
      return
    }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      addGuestCartItem(product.id, quantity)
      navigate('/cart')
      return
    }
    const { data: existing, error: lookupError } = await supabase.from('cart_items').select('id,quantity').eq('user_id', user.id).eq('product_id', product.id).maybeSingle()
    const result = lookupError ? { error: lookupError } : existing
      ? await supabase.from('cart_items').update({ quantity: Math.min(product.stock_quantity, existing.quantity + quantity) }).eq('id', existing.id)
      : await supabase.from('cart_items').insert({ user_id: user.id, product_id: product.id, quantity })
    if (result.error) notify('error', result.error.message)
    else {
      window.dispatchEvent(new Event('norstar-cart-updated'))
      navigate('/cart')
    }
  }
  return <button className="button button-secondary buy-now-button" onClick={() => void buyNow()}><ArrowRight size={16} /> Buy now</button>
}

function AuthPage({ mode, notify }: { mode: 'login' | 'register'; notify: (kind: Notice['kind'], text: string) => void }) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const register = mode === 'register'
  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    if (password.length < 8) { notify('error', 'Password must be at least 8 characters.'); return }
    setLoading(true)
    const result = register
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: name.trim(), phone: phone.trim() } } })
      : await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (result.error) notify('error', result.error.message)
    else if (register && !result.data.session) notify('success', 'Account created. Check your email to confirm your address, then sign in.')
    else { notify('success', register ? 'Welcome to NORSTAR!' : 'Welcome back!'); navigate('/account') }
  }
  return <div className="auth-page">
    <div className="auth-aside"><div className="auth-aside-content"><Logo inverse /><span className="eyebrow">A LITTLE MORE JOY, EVERY DAY</span><h2>Good things<br />are closer than<br /><em>you think.</em></h2><p>Sign in for thoughtful finds, easy checkout, and order updates all in one place.</p><span className="auth-aside-bottom"><ShieldCheck size={17} /> Your details stay safe with us</span></div></div>
    <div className="auth-form-wrap"><div className="auth-card">
      <div className="auth-mobile-logo"><Logo /></div><span className="eyebrow">{register ? 'JOIN THE NORSTAR COMMUNITY' : 'WELCOME BACK'}</span><h1>{register ? 'Create your account' : 'Sign in to NORSTAR'}</h1><p>{register ? 'Save your details and keep all your orders in one happy place.' : 'Your next favorite is just around the corner.'}</p>
      <form onSubmit={submit}>
        {register && <><label>Full name<input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label><label>Phone number<input required autoComplete="tel" type="tel" pattern="[0-9+() -]{8,20}" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" /></label></>}
        <label>Email address<input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label>Password<input required type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" /></label>
        <button className="button button-primary auth-submit" disabled={loading}>{loading ? <LoaderCircle size={18} className="spin" /> : register ? 'Create account' : 'Sign in'} <ArrowRight size={17} /></button>
      </form>
      <div className="auth-switch">{register ? 'Already have an account?' : 'New to NORSTAR?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></div>
      <div className="auth-security"><LockKeyhole size={14} /> Secure and encrypted authentication</div>
    </div></div>
  </div>
}

type CartRow = { id: string; quantity: number; product: Product }

function CartPage({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const [items, setItems] = useState<CartRow[]>([])
  const [loading, setLoading] = useState(true)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddress, setSelectedAddress] = useState('')
  const [placing, setPlacing] = useState(false)
  const [isGuest, setIsGuest] = useState(false)
  const [guestAddress, setGuestAddress] = useState<CheckoutAddress>({
    recipient_name: '', phone: '', line1: '', line2: '', city: '', region: '', postal_code: '', country: 'India',
  })
  const navigate = useNavigate()
  const load = useCallback(async () => {
    if (!supabase) {
      setIsGuest(true)
      const saved = readGuestCart()
      setItems(saved.flatMap((item) => {
        const product = demoProducts.find((entry) => entry.id === item.product_id)
        return product ? [{ id: item.product_id, quantity: item.quantity, product }] : []
      }))
      setLoading(false)
      return
    }
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setIsGuest(true)
      const saved = readGuestCart()
      if (!saved.length) { setLoading(false); return }
      const { data, error } = await supabase.from('products').select('*').in('id', saved.map((item) => item.product_id))
      if (error) notify('error', error.message)
      else {
        const products = (data ?? []) as Product[]
        setItems(saved.flatMap((item) => {
          const product = products.find((entry) => entry.id === item.product_id)
          return product ? [{ id: item.product_id, quantity: item.quantity, product }] : []
        }))
      }
      setLoading(false)
      return
    }
    setIsGuest(false)
    const [{ data, error }, addressResult] = await Promise.all([
      supabase.from('cart_items').select('id,quantity,product:products(*)').eq('user_id', user.id),
      supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }),
    ])
    if (error) notify('error', error.message)
    else setItems((data ?? []).filter((row) => row.product).map((row) => ({ id: row.id, quantity: row.quantity, product: row.product as unknown as Product })))
    if (!addressResult.error) {
      const loaded = (addressResult.data ?? []) as Address[]
      setAddresses(loaded)
      setSelectedAddress((current) => current || loaded.find((address) => address.is_default)?.id || loaded[0]?.id || '')
    }
    setLoading(false)
  }, [notify])
  useEffect(() => { void load() }, [load])
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [items])
  const updateQuantity = async (item: CartRow, quantity: number) => {
    if (isGuest) {
      const next = quantity < 1
        ? readGuestCart().filter((entry) => entry.product_id !== item.product.id)
        : quantity <= item.product.stock_quantity
          ? readGuestCart().map((entry) => entry.product_id === item.product.id ? { ...entry, quantity } : entry)
          : null
      if (!next) { notify('error', `Only ${item.product.stock_quantity} available.`); return }
      saveGuestCart(next)
      setItems((current) => quantity < 1
        ? current.filter((entry) => entry.product.id !== item.product.id)
        : current.map((entry) => entry.product.id === item.product.id ? { ...entry, quantity } : entry))
      return
    }
    if (!supabase) return
    if (quantity < 1) {
      const { error } = await supabase.from('cart_items').delete().eq('id', item.id)
      if (error) notify('error', error.message)
      else setItems((current) => current.filter((entry) => entry.id !== item.id))
    } else if (quantity <= item.product.stock_quantity) {
      const { error } = await supabase.from('cart_items').update({ quantity }).eq('id', item.id)
      if (error) notify('error', error.message)
      else setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity } : entry))
    } else notify('error', `Only ${item.product.stock_quantity} available.`)
    window.dispatchEvent(new Event('norstar-cart-updated'))
  }
  const checkout = async () => {
    if (isGuest) {
      const requiredAddressFields: (keyof CheckoutAddress)[] = ['recipient_name', 'phone', 'line1', 'city', 'region', 'postal_code', 'country']
      if (requiredAddressFields.some((field) => !guestAddress[field].trim())) {
        notify('error', 'Enter your name, phone, and complete delivery address.')
        return
      }
      if (!/^[0-9+() -]{8,20}$/.test(guestAddress.phone) || !/^[0-9]{6}$/.test(guestAddress.postal_code)) {
        notify('error', 'Enter a valid phone number and 6-digit PIN code.')
        return
      }
      if (!items.length) return
      setPlacing(true)
      const accessToken = createTrackingToken()
      let orderNumber = `NS-DEMO-${Date.now().toString(36).toUpperCase()}`
      let orderStatus = 'pending'
      let createdAt = new Date().toISOString()
      let orderTotal = subtotal
      if (supabase) {
        const { data, error } = await supabase.rpc('place_guest_order', {
          p_items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
          p_address: guestAddress,
          p_access_token: accessToken,
        })
        if (error) {
          setPlacing(false)
          notify('error', error.message)
          return
        }
        if (!data || typeof data !== 'object' || typeof data.order_number !== 'string') {
          setPlacing(false)
          notify('error', 'The order was not confirmed. Please try again.')
          return
        }
        orderNumber = data.order_number
        if (typeof data.status === 'string') orderStatus = data.status
        if (typeof data.created_at === 'string') createdAt = data.created_at
        if (typeof data.total === 'number' || typeof data.total === 'string') orderTotal = Number(data.total)
      }
      const total = orderTotal
      const order: Order = {
        id: orderNumber,
        order_number: orderNumber,
        user_id: '',
        status: orderStatus,
        payment_method: 'cash_on_delivery',
        subtotal: total,
        total,
        recipient_name: guestAddress.recipient_name,
        phone: guestAddress.phone,
        address_line1: guestAddress.line1,
        address_line2: guestAddress.line2,
        city: guestAddress.city,
        region: guestAddress.region,
        postal_code: guestAddress.postal_code,
        country: guestAddress.country,
        created_at: createdAt,
        order_items: items.map((item) => ({
          id: `${orderNumber}-${item.product.id}`,
          product_name: item.product.name,
          product_image: item.product.image_urls?.[0] || '',
          unit_price: item.product.price,
          quantity: item.quantity,
          line_total: item.product.price * item.quantity,
        })),
      }
      saveGuestOrder(order, accessToken)
      saveGuestCart([])
      setPlacing(false)
      notify('success', `Order ${orderNumber} placed. Pay by Cash on Delivery.`)
      navigate('/orders')
      return
    }
    if (!supabase) return
    if (!selectedAddress) { notify('error', 'Add a delivery address before placing your order.'); navigate('/account'); return }
    setPlacing(true)
    const { data, error } = await supabase.rpc('place_order', { p_address_id: selectedAddress })
    setPlacing(false)
    if (error) notify('error', error.message)
    else {
      window.dispatchEvent(new Event('norstar-cart-updated'))
      notify('success', `Order ${data.order_number} placed. Pay by Cash on Delivery.`)
      navigate('/orders')
    }
  }
  return <div className="page-wrap">
    <div className="page-title compact"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your bag</span></div><span className="eyebrow">YOUR GOOD FINDS</span><h1>Your shopping bag</h1><p>A little something for your everyday.</p></div>
    {loading ? <InlineLoading /> : !items.length ? <EmptyState title="Your bag is looking a little light" text="There are good things waiting to be found." action={<Link className="button button-primary" to="/products">Explore the shop <ArrowRight size={17} /></Link>} /> :
      <div className="cart-layout"><div className="cart-items"><div className="cart-head"><span>ITEM</span><span>QUANTITY</span><span>SUBTOTAL</span></div>
        {items.map((item) => <div className="cart-row" key={item.id}><Link to={`/products/${item.product.slug}`} className="cart-product-img"><img src={item.product.image_urls?.[0] || demoImage} alt={item.product.name} /></Link><div className="cart-product-copy"><Link to={`/products/${item.product.slug}`}>{item.product.name}</Link><span>{formatPrice(item.product.price)}</span><button className="remove-link" onClick={() => void updateQuantity(item, 0)}><Trash2 size={14} /> Remove</button></div><div className="quantity-picker cart-quantity"><button aria-label="Decrease quantity" onClick={() => void updateQuantity(item, item.quantity - 1)}><Minus size={14} /></button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => void updateQuantity(item, item.quantity + 1)}><Plus size={14} /></button></div><strong className="cart-line-price">{formatPrice(item.product.price * item.quantity)}</strong></div>)}
        <Link to="/products" className="continue-shopping"><ArrowLeft size={16} /> Continue shopping</Link></div>
        <aside className="order-summary"><span className="eyebrow">THE NEXT STEP</span><h2>Order summary</h2><div className="summary-line"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><strong className="free-label">Calculated at delivery</strong></div><div className="summary-total"><span>Total</span><strong>{formatPrice(subtotal)}</strong></div>
          {isGuest ?           <div className="guest-address-form"><h3>Delivery address</h3><label>Full name<input required autoComplete="name" value={guestAddress.recipient_name} onChange={(e) => setGuestAddress({ ...guestAddress, recipient_name: e.target.value })} /></label><label>Phone number<input required autoComplete="tel" type="tel" pattern="[0-9+() -]{8,20}" value={guestAddress.phone} onChange={(e) => setGuestAddress({ ...guestAddress, phone: e.target.value })} /></label><label>Address<input required autoComplete="street-address" value={guestAddress.line1} onChange={(e) => setGuestAddress({ ...guestAddress, line1: e.target.value })} /></label><label>Apartment, suite, etc. (optional)<input autoComplete="address-line2" value={guestAddress.line2} onChange={(e) => setGuestAddress({ ...guestAddress, line2: e.target.value })} /></label><div className="guest-address-row"><label>City<input required autoComplete="address-level2" value={guestAddress.city} onChange={(e) => setGuestAddress({ ...guestAddress, city: e.target.value })} /></label><label>State<input required autoComplete="address-level1" value={guestAddress.region} onChange={(e) => setGuestAddress({ ...guestAddress, region: e.target.value })} /></label></div><div className="guest-address-row"><label>PIN code<input required autoComplete="postal-code" pattern="[0-9]{6}" value={guestAddress.postal_code} onChange={(e) => setGuestAddress({ ...guestAddress, postal_code: e.target.value })} /></label><label>Country<input required autoComplete="country-name" value={guestAddress.country} onChange={(e) => setGuestAddress({ ...guestAddress, country: e.target.value })} /></label></div></div>
            : <><label className="address-select-label">Deliver to<select required value={selectedAddress} onChange={(e) => setSelectedAddress(e.target.value)}><option value="">Choose an address</option>{addresses.map((address) => <option value={address.id} key={address.id}>{address.recipient_name} — {address.city}, {address.region}</option>)}</select></label>
              {!addresses.length && <Link className="add-address-note" to="/account">Add your delivery address <ArrowRight size={14} /></Link>}</>}
          <div className="cod-note"><CreditCard size={18} /><span><b>Cash on Delivery</b><small>Pay when your order arrives.</small></span></div>
          <button className="button button-primary checkout-button" disabled={placing || !items.length} onClick={() => void checkout()}>{placing ? <LoaderCircle size={18} className="spin" /> : <LockKeyhole size={17} />} Place your order <ArrowRight size={16} /></button>
          <p className="checkout-fineprint">Secure checkout · No payment required now</p>
        </aside></div>}
  </div>
}

function AccountPage({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const client = supabase
  const [profile, setProfile] = useState({ full_name: '', phone: '' })
  const [addresses, setAddresses] = useState<Address[]>([])
  const [form, setForm] = useState({ recipient_name: '', phone: '', line1: '', line2: '', city: '', region: '', postal_code: '', country: 'India' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userId, setUserId] = useState('')
  useEffect(() => {
    if (!client) return
    client.auth.getUser().then(async ({ data }) => {
      const user = data.user
      if (!user) { setLoading(false); return }
      setUserId(user.id)
      const [profileResult, addressResult] = await Promise.all([
        client.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle(),
        client.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }),
      ])
      if (profileResult.data) setProfile(profileResult.data)
      if (!addressResult.error) setAddresses((addressResult.data ?? []) as Address[])
      setLoading(false)
    })
  }, [])
  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase || !userId) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ full_name: profile.full_name.trim(), phone: profile.phone.trim() }).eq('id', userId)
    setSaving(false)
    notify(error ? 'error' : 'success', error?.message ?? 'Your profile has been updated.')
  }
  const addAddress = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase || !userId) return
    setSaving(true)
    const { data, error } = await supabase.from('addresses').insert({ ...form, user_id: userId, is_default: addresses.length === 0 }).select().single()
    setSaving(false)
    if (error) notify('error', error.message)
    else {
      setAddresses((current) => [...current, data as Address])
      setForm({ recipient_name: '', phone: '', line1: '', line2: '', city: '', region: '', postal_code: '', country: 'India' })
      notify('success', 'Delivery address saved.')
    }
  }
  const removeAddress = async (id: string) => {
    if (!supabase) return
    const { error } = await supabase.from('addresses').delete().eq('id', id)
    if (error) notify('error', error.message)
    else { setAddresses((current) => current.filter((address) => address.id !== id)); notify('success', 'Address removed.') }
  }
  if (!userId && !loading) return <div className="page-wrap"><EmptyState title="Your account is just a sign-in away" text="Sign in to manage your details and delivery addresses." action={<Link className="button button-primary" to="/login">Sign in</Link>} /></div>
  return <div className="page-wrap account-wrap"><div className="page-title compact"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>My account</span></div><span className="eyebrow">YOUR NORSTAR ACCOUNT</span><h1>Your details, your way.</h1><p>Keep your profile and delivery details up to date.</p></div>
    {loading ? <InlineLoading /> : <div className="account-grid"><section className="account-card"><div className="account-card-heading"><div className="account-card-icon"><CircleUserRound /></div><div><h2>Personal details</h2><p>The basics, so we know it's you.</p></div></div><form onSubmit={saveProfile}><label>Full name<input required value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} /></label><label>Phone number<input required type="tel" pattern="[0-9+() -]{8,20}" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save your details'}</button></form></section>
      <section className="account-card address-card"><div className="account-card-heading"><div className="account-card-icon"><Truck /></div><div><h2>Delivery addresses</h2><p>Where should we send your good finds?</p></div></div>
        {addresses.map((address) => <div className="saved-address" key={address.id}><div><b>{address.recipient_name} {address.is_default && <span className="default-tag">DEFAULT</span>}</b><span>{address.phone}</span><span>{address.line1}{address.line2 ? `, ${address.line2}` : ''}</span><span>{address.city}, {address.region} {address.postal_code}, {address.country}</span></div><button className="icon-btn remove-address" onClick={() => void removeAddress(address.id)} aria-label="Remove address"><Trash2 size={16} /></button></div>)}
        <h3>Add a new address</h3><form onSubmit={addAddress} className="address-form">
          <label>Recipient name<input required value={form.recipient_name} onChange={(e) => setForm({ ...form, recipient_name: e.target.value })} /></label>
          <label>Phone number<input required type="tel" pattern="[0-9+() -]{8,20}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label className="full-field">Address line 1<input required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} /></label>
          <label className="full-field">Address line 2 <span className="optional">(optional)</span><input value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} /></label>
          <label>City<input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label><label>State / region<input required value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></label>
          <label>Postal code<input required pattern="[A-Za-z0-9 -]{4,12}" value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })} /></label><label>Country<input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} /></label>
          <button className="button button-primary full-field" disabled={saving}>{saving ? 'Saving…' : 'Save delivery address'} <Plus size={16} /></button>
        </form>
      </section>
      <Link to="/orders" className="account-order-link"><Box /><span><b>Your orders</b><small>Check in on your recent good finds</small></span><ArrowRight /></Link>
    </div>}
  </div>
}

function OrdersPage() {
  const client = supabase
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState('')
  const [error, setError] = useState('')
  const load = useCallback(async (id?: string) => {
    if (!supabase) return
    const currentId = id || userId
    if (!currentId) return
    const { data, error: queryError } = await supabase.from('orders').select('*,order_items(*)').eq('user_id', currentId).order('created_at', { ascending: false })
    if (queryError) setError(queryError.message)
    else { setError(''); setOrders((data ?? []) as Order[]) }
    setLoading(false)
  }, [userId])
  useEffect(() => {
    let active = true
    const loadOrders = async () => {
      const savedGuestOrders = readGuestOrders()
      if (!client) {
        setOrders(savedGuestOrders.map((entry) => entry.order))
        setLoading(false)
        return
      }
      const { data, error: authError } = await client.auth.getUser()
      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }
      if (!data.user) {
        const tracked = await Promise.all(savedGuestOrders.map(async (entry) => {
          const { data: trackingData, error: trackingError } = await client.rpc('track_guest_order', {
            p_order_number: entry.order.order_number,
            p_access_token: entry.accessToken,
          })
          if (trackingError) {
            setError(trackingError.message)
            return entry.order
          }
          if (!trackingData || typeof trackingData !== 'object' || typeof trackingData.status !== 'string') return entry.order
          return {
            ...entry.order,
            status: trackingData.status,
            delivery_date: typeof trackingData.delivery_date === 'string' ? trackingData.delivery_date : null,
          }
        }))
        if (active) {
          setOrders(tracked)
          setLoading(false)
        }
        return
      }
      setUserId(data.user.id)
      await load(data.user.id)
    }
    void loadOrders()
    return () => { active = false }
  }, [client, load])
  useEffect(() => {
    if (!client || !userId) return
    const channel = client.channel(`customer-orders-${userId}`).on('postgres_changes', {
      event: 'UPDATE', schema: 'public', table: 'orders', filter: `user_id=eq.${userId}`,
    }, () => void load()).subscribe()
    return () => { void client.removeChannel(channel) }
  }, [client, load, userId])
  useEffect(() => {
    if (client) return
    const reloadGuestOrders = () => setOrders(readGuestOrders().map((entry) => entry.order))
    window.addEventListener('norstar-orders-updated', reloadGuestOrders)
    window.addEventListener('storage', reloadGuestOrders)
    return () => {
      window.removeEventListener('norstar-orders-updated', reloadGuestOrders)
      window.removeEventListener('storage', reloadGuestOrders)
    }
  }, [client])
  if (!userId && !loading && !orders.length) return <div className="page-wrap"><EmptyState title="Your orders are right here" text="Guest orders placed in this browser will appear here. Sign in to view account orders." action={<Link className="button button-primary" to="/products">Shop products</Link>} /></div>
  return <div className="page-wrap"><div className="page-title compact"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>My orders</span></div><span className="eyebrow">YOUR GOOD FINDS, ON THEIR WAY</span><h1>Order history</h1><p>Every good thing you've ordered, all in one place.</p></div>
    {error && <div className="inline-error">{error}</div>}
    {loading ? <InlineLoading /> : orders.length ? <div className="orders-list">{orders.map((order) => <OrderCard order={order} key={order.id} />)}</div> : <EmptyState title="Your first order is waiting" text="When you find something you love, it'll show up here." action={<Link className="button button-primary" to="/products">Explore the shop</Link>} />}
  </div>
}

function OrderCard({ order, admin = false, onStatusChange, onDeliveryDateChange, savingDeliveryDate = false }: {
  order: Order; admin?: boolean; onStatusChange?: (id: string, status: string) => void
  onDeliveryDateChange?: (id: string, date: string | null) => void; savingDeliveryDate?: boolean
}) {
  const [deliveryDate, setDeliveryDate] = useState(order.delivery_date ?? '')
  useEffect(() => setDeliveryDate(order.delivery_date ?? ''), [order.delivery_date])
  const trackingSteps = ['confirmed', 'processing', 'shipped', 'out_for_delivery', 'delivered']
  const trackingPosition = trackingSteps.indexOf(order.status)
  return <article className="order-card"><div className="order-card-top"><div><span className="eyebrow">ORDER PLACED {new Date(order.created_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span><h3>{order.order_number}</h3></div><span className={`status-pill status-${order.status}`}>{formatStatus(order.status)}</span></div>
    <div className="order-delivery-date"><CalendarDays size={16} /><span><small>Scheduled delivery</small><b>{order.delivery_date ? formatDeliveryDate(order.delivery_date) : admin ? 'Not scheduled' : 'The store will confirm your delivery date.'}</b></span></div>
    {!admin && <div className={`order-tracking ${order.status === 'cancelled' ? 'tracking-cancelled' : ''}`} aria-label={`Order tracking: ${formatStatus(order.status)}`}><span className="tracking-title">Track your order</span>{order.status === 'cancelled' ? <b>This order was cancelled.</b> : <div className="tracking-steps">{trackingSteps.map((step, index) => <div className={`tracking-step ${trackingPosition >= index ? 'complete' : ''} ${trackingPosition === index ? 'current' : ''}`} key={step}><i /><span>{formatStatus(step)}</span></div>)}</div>}</div>}
    <div className="order-card-content"><div className="order-items-list">{(order.order_items ?? []).map((item) => <div className="order-item" key={item.id}>{item.product_image && <img src={item.product_image} alt="" />}<span>{item.product_name} <small>× {item.quantity}</small></span><b>{formatPrice(item.line_total)}</b></div>)}</div>
      <div className="order-card-side"><div><span>Delivering to</span><b>{order.recipient_name} · {order.phone}</b><small>{order.address_line1}{order.address_line2 ? `, ${order.address_line2}` : ''}<br />{order.city}, {order.region} {order.postal_code}</small></div><div><span>Payment</span><b>Cash on Delivery</b></div>{admin && onStatusChange && <label className="status-select">Update status<select value={order.status} onChange={(e) => onStatusChange(order.id, e.target.value)}>{ORDER_STATUSES.filter((status) => status !== 'delivered' || order.status === 'delivered').map((status) => <option key={status} value={status}>{formatStatus(status)}</option>)}</select></label>}
        {admin && onDeliveryDateChange && <form className="delivery-date-control" onSubmit={(event) => { event.preventDefault(); onDeliveryDateChange(order.id, deliveryDate || null) }}>
          <label htmlFor={`delivery-date-${order.id}`}>Set delivery date<input id={`delivery-date-${order.id}`} type="date" value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} /></label>
          <button className="button button-secondary" disabled={savingDeliveryDate || deliveryDate === (order.delivery_date ?? '')}>{savingDeliveryDate ? 'Saving…' : 'Save date'}</button>
        </form>}
      </div>
    </div><div className="order-card-bottom"><span>{order.order_items?.length ?? 0} items · Cash on Delivery</span><b>Total <strong>{formatPrice(order.total)}</strong></b></div>
  </article>
}

function DeliveryPage() {
  const client = supabase
  const [authorized, setAuthorized] = useState<boolean | null>(null)
  const [accessError, setAccessError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [updatingOrderId, setUpdatingOrderId] = useState('')
  const [userId, setUserId] = useState('')

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    if (!client) {
      setOrders(getDueGuestOrders())
      setLoading(false)
      return
    }
    const todayDate = localDateValue(new Date())
    const { data, error } = await client.from('orders')
      .select('*,order_items(*,products(barcode))')
      .lte('delivery_date', todayDate)
      .eq('status', 'out_for_delivery')
      .order('delivery_date', { ascending: true })
      .order('created_at', { ascending: true })
    if (error) setLoadError(error.message)
    else setOrders((data ?? []) as Order[])
    setLoading(false)
  }, [client])

  useEffect(() => {
    if (!client) {
      setAuthorized(true)
      void loadOrders()
      return
    }
    let cancelled = false
    const authorize = async () => {
      const { data, error } = await client.auth.getUser()
      if (cancelled) return
      if (error) {
        setAccessError(error.message)
        setAuthorized(false)
        setLoading(false)
        return
      }
      if (!data.user) {
        setAuthorized(false)
        setLoading(false)
        return
      }
      setUserId(data.user.id)
      const { data: admin, error: adminError } = await client.from('admins')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle()
      if (cancelled) return
      if (adminError) {
        setAccessError(adminError.message)
        setAuthorized(false)
        setLoading(false)
        return
      }
      setAuthorized(Boolean(admin))
      if (admin) await loadOrders()
      else setLoading(false)
    }
    void authorize()
    return () => { cancelled = true }
  }, [client, loadOrders])

  useEffect(() => {
    if (client) return
    const reloadLocalOrders = () => setOrders(getDueGuestOrders())
    window.addEventListener('norstar-orders-updated', reloadLocalOrders)
    window.addEventListener('storage', reloadLocalOrders)
    return () => {
      window.removeEventListener('norstar-orders-updated', reloadLocalOrders)
      window.removeEventListener('storage', reloadLocalOrders)
    }
  }, [client])

  useEffect(() => {
    if (!client || !userId || !authorized) return
    const channel = client.channel(`norstar-delivery-orders-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void loadOrders())
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [authorized, client, loadOrders, userId])

  const markDelivered = async (orderId: string) => {
    if (!client) {
      updateGuestOrder(orderId, { status: 'delivered' })
      setOrders((current) => current.filter((order) => order.id !== orderId))
      return
    }
    setUpdatingOrderId(orderId)
    setLoadError('')
    const { data, error } = await client.from('orders')
      .update({ status: 'delivered' })
      .eq('id', orderId)
      .eq('status', 'out_for_delivery')
      .select('id')
      .maybeSingle()
    if (error) setLoadError(error.message)
    else if (!data) setLoadError('This order is no longer awaiting delivery. Refresh the list and try again.')
    else await loadOrders()
    setUpdatingOrderId('')
  }

  const overdueDeliveries = orders.filter((order) => (order.delivery_date ?? '') < localDateValue(new Date()))

  if (authorized === null) return <div className="page-wrap"><InlineLoading /></div>
  if (!authorized) return <div className="page-wrap admin-denied">
    <div className="denied-icon"><ShieldCheck /></div><span className="eyebrow">STAFF ACCESS ONLY</span>
    <h1>Delivery desk access required.</h1>
    <p>{accessError || 'Sign in with an authorized NORSTAR admin account to scan deliveries.'}</p>
    <Link className="button button-primary" to="/login">Sign in to your account</Link>
  </div>

  return <div className="admin-layout">
    <aside className="admin-sidebar"><Logo /><span className="admin-label">DELIVERY OPERATIONS</span>
      <nav><Link className="active" to="/delivery"><Truck size={17} /> Due deliveries</Link><Link to="/admin"><ArrowLeft size={16} /> Admin console</Link></nav>
      <Link className="back-store-link" to="/"><ArrowLeft size={16} /> Back to storefront</Link>
    </aside>
    <section className="admin-content delivery-content">
      <div className="admin-topbar"><div><span className="eyebrow">NORSTAR DELIVERY DESK</span><h1>Due deliveries</h1></div>
        <button className="button button-secondary" onClick={() => void loadOrders()} disabled={loading}><RefreshCw size={15} /> Refresh</button>
      </div>
      <div className="delivery-stats">
        <div><span>Due or overdue</span><strong>{orders.length}</strong></div>
        <div><span>Past due</span><strong>{overdueDeliveries.length}</strong></div>
      </div>
      {!client && <div className="delivery-demo-warning">Demo mode — orders stay in this browser. Configure Supabase to share orders across devices.</div>}
      <div className="delivery-instructions"><ScanLine size={19} /><span><b>Scan every item before handover.</b> Use a barcode scanner that types the code into the field and presses Enter.</span></div>
      {loadError && <div className="inline-error" role="alert">{loadError}</div>}
      {loading ? <InlineLoading /> : orders.length ? <div className="delivery-orders">
        {orders.map((order) => <DeliveryOrderCard key={order.id} order={order} saving={updatingOrderId === order.id} onDelivered={() => void markDelivered(order.id)} />)}
      </div> : <EmptyState title="No deliveries due" text="Orders scheduled for today or earlier and marked Out for Delivery will appear here." />}
    </section>
  </div>
}

function DeliveryOrderCard({ order, saving, onDelivered }: { order: Order; saving: boolean; onDelivered: () => void }) {
  const [barcode, setBarcode] = useState('')
  const [scanned, setScanned] = useState<Record<string, number>>({})
  const [scanMessage, setScanMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const items = order.order_items ?? []
  const getItemBarcode = (item: (typeof items)[number]) => item.product_barcode?.trim() || item.products?.barcode?.trim() || ''
  const allBarcodesConfigured = items.length > 0 && items.every((item) => Boolean(getItemBarcode(item)))
  const scannedCount = Object.values(scanned).reduce((count, quantity) => count + quantity, 0)
  const totalUnits = items.reduce((count, item) => count + item.quantity, 0)
  const readyToDeliver = allBarcodesConfigured && scannedCount === totalUnits

  const scanItem = (event: FormEvent) => {
    event.preventDefault()
    const value = barcode.trim().toLocaleLowerCase()
    const matchingItem = items.find((item) =>
      getItemBarcode(item).toLocaleLowerCase() === value && (scanned[item.id] ?? 0) < item.quantity
    )
    if (!value) {
      setScanMessage({ kind: 'error', text: 'Scan or enter a product barcode first.' })
    } else if (!matchingItem) {
      setScanMessage({ kind: 'error', text: 'That barcode is not an outstanding item on this order.' })
    } else {
      setScanned((current) => ({ ...current, [matchingItem.id]: (current[matchingItem.id] ?? 0) + 1 }))
      setScanMessage({ kind: 'success', text: `${matchingItem.product_name} scanned.` })
    }
    setBarcode('')
  }

  return <article className="delivery-order-card">
    <div className="delivery-order-heading"><div><span className="eyebrow">ORDER · {new Date(order.created_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span><h2>{order.order_number}</h2><small className="delivery-due-date">Scheduled {formatDeliveryDate(order.delivery_date)}</small></div><span className="status-pill status-out_for_delivery">Out for delivery</span></div>
    <div className="delivery-customer"><span><b>{order.recipient_name}</b><small><Phone size={13} />{order.phone}</small></span><small><MapPin size={14} />{order.address_line1}{order.address_line2 ? `, ${order.address_line2}` : ''}, {order.city}, {order.region} {order.postal_code}</small></div>
    <div className="delivery-items">
      {items.map((item) => {
        const count = scanned[item.id] ?? 0
        const itemBarcode = getItemBarcode(item)
        const missingBarcode = !itemBarcode
        return <div className={`delivery-item ${count === item.quantity && !missingBarcode ? 'scanned' : ''}`} key={item.id}>
          <span className="delivery-item-check">{count === item.quantity && !missingBarcode ? <Check size={15} /> : <PackageCheck size={15} />}</span>
          <span className="delivery-item-name"><b>{item.product_name}</b><small>{missingBarcode ? 'Barcode not set · update this product in the admin catalog' : `Barcode · ${itemBarcode}`}</small></span>
          <span className="delivery-item-quantity">{count}/{item.quantity}</span>
        </div>
      })}
      {!items.length && <p className="delivery-barcode-warning">This order has no scannable items.</p>}
      {!allBarcodesConfigured && items.length > 0 && <p className="delivery-barcode-warning">Set a barcode for every item in the admin product catalog before completing this delivery.</p>}
    </div>
    {allBarcodesConfigured && scannedCount < totalUnits && <form className="delivery-scan-form" onSubmit={scanItem}>
      <label htmlFor={`barcode-${order.id}`}><ScanLine size={17} /> Scan product barcode</label>
      <div><input id={`barcode-${order.id}`} value={barcode} onChange={(event) => setBarcode(event.target.value)} placeholder="Scan or type barcode, then press Enter" autoComplete="off" /><button className="button button-primary"><ScanLine size={16} /> Scan item</button></div>
      {scanMessage && <small className={`delivery-scan-message ${scanMessage.kind}`} role="status">{scanMessage.text}</small>}
    </form>}
    <div className="delivery-order-footer"><span>{scannedCount} of {totalUnits} item{totalUnits === 1 ? '' : 's'} scanned</span>
      <button className="button button-primary delivery-complete-button" onClick={onDelivered} disabled={!readyToDeliver || saving}>{saving ? <LoaderCircle className="spin" size={16} /> : <Check size={16} />}{saving ? 'Saving…' : 'Mark delivered'}</button>
    </div>
  </article>
}

type AdminTab = 'overview' | 'products' | 'categories' | 'orders'

function AdminPage({ notify }: { notify: (kind: Notice['kind'], text: string) => void }) {
  const client = supabase
  const [authorized, setAuthorized] = useState<boolean | null>(null)
  const [tab, setTab] = useState<AdminTab>('overview')
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [showProductForm, setShowProductForm] = useState(false)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [userId, setUserId] = useState('')
  const [savingDeliveryDateId, setSavingDeliveryDateId] = useState('')
  const reload = useCallback(async () => {
    if (!supabase) {
      setProducts(demoProducts)
      setCategories(demoCategories)
      setOrders(readGuestOrders().map((entry) => entry.order))
      setLoading(false)
      return
    }
    const [productResult, categoryResult, orderResult] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
      supabase.from('orders').select('*,order_items(*)').order('created_at', { ascending: false }),
    ])
    if (productResult.error) notify('error', productResult.error.message)
    else setProducts((productResult.data ?? []) as Product[])
    if (!categoryResult.error) setCategories((categoryResult.data ?? []) as Category[])
    if (orderResult.error) notify('error', orderResult.error.message)
    else setOrders((orderResult.data ?? []) as Order[])
    setLoading(false)
  }, [notify])
  useEffect(() => {
    if (client) return
    const reloadGuestOrders = () => setOrders(readGuestOrders().map((entry) => entry.order))
    window.addEventListener('norstar-orders-updated', reloadGuestOrders)
    window.addEventListener('storage', reloadGuestOrders)
    return () => {
      window.removeEventListener('norstar-orders-updated', reloadGuestOrders)
      window.removeEventListener('storage', reloadGuestOrders)
    }
  }, [client])
  useEffect(() => {
    if (!client) {
      setAuthorized(true)
      void reload()
      return
    }
    client.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setAuthorized(false); setLoading(false); return }
      setUserId(data.user.id)
      const { data: admin, error } = await client.from('admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
      setAuthorized(!error && Boolean(admin))
      if (admin) await reload()
      else setLoading(false)
    })
  }, [reload])
  useEffect(() => {
    if (!client || !userId || !authorized) return
    const channel = client.channel('norstar-admin-orders').on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => void reload()).subscribe()
    return () => { void client.removeChannel(channel) }
  }, [authorized, client, reload, userId])
  const statusChange = async (id: string, status: string) => {
    if (status === 'delivered') {
      notify('error', 'Scan all product barcodes in the delivery desk before marking an order delivered.')
      return
    }
    if (!supabase) {
      updateGuestOrder(id, { status })
      setOrders((current) => current.map((order) => order.id === id ? { ...order, status } : order))
      notify('success', 'Demo order status updated.')
      return
    }
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    if (error) notify('error', error.message)
    else { notify('success', 'Order status updated.'); await reload() }
  }
  const deliveryDateChange = async (id: string, deliveryDate: string | null) => {
    if (!supabase) {
      updateGuestOrder(id, { delivery_date: deliveryDate })
      setOrders((current) => current.map((order) => order.id === id ? { ...order, delivery_date: deliveryDate } : order))
      notify('success', deliveryDate ? 'Delivery date saved.' : 'Delivery date cleared.')
      return
    }
    setSavingDeliveryDateId(id)
    const { error } = await supabase.from('orders').update({ delivery_date: deliveryDate }).eq('id', id)
    setSavingDeliveryDateId('')
    if (error) notify('error', error.message)
    else { notify('success', deliveryDate ? 'Delivery date saved.' : 'Delivery date cleared.'); await reload() }
  }
  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}"?`)) return
    if (!supabase) {
      setProducts((current) => current.filter((item) => item.id !== product.id))
      notify('success', 'Demo product deleted.')
      return
    }
    const { error } = await supabase.from('products').delete().eq('id', product.id)
    if (error) notify('error', error.message)
    else { notify('success', 'Product deleted.'); await reload() }
  }
  const deleteCategory = async (category: Category) => {
    if (!window.confirm(`Delete the "${category.name}" category?`)) return
    if (!supabase) {
      setCategories((current) => current.filter((item) => item.id !== category.id))
      notify('success', 'Demo category deleted.')
      return
    }
    const { error } = await supabase.from('categories').delete().eq('id', category.id)
    if (error) notify('error', error.message)
    else { notify('success', 'Category deleted.'); await reload() }
  }
  if (authorized === null) return <div className="page-wrap"><InlineLoading /></div>
  if (!authorized) return <div className="page-wrap admin-denied"><div className="denied-icon"><ShieldCheck /></div><span className="eyebrow">RESTRICTED AREA</span><h1>Admin access only.</h1><p>This area is reserved for authorized NORSTAR team members. Sign in with an admin account to continue.</p><Link className="button button-primary" to="/login">Sign in to your account</Link></div>
  const totalRevenue = orders.filter((order) => order.status !== 'cancelled').reduce((total, order) => total + Number(order.total), 0)
  const pendingOrders = orders.filter((order) => order.status === 'pending').length
  const lowStockProducts = products.filter((product) => product.active && product.stock_quantity < 5)
  const statusCounts = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  }))
  return <div className="admin-layout">
    <aside className="admin-sidebar"><Logo /><span className="admin-label">STORE MANAGEMENT</span><nav>{([
      ['overview', 'Overview', <Sparkles size={17} />],
      ['products', 'Products', <ShoppingBag size={17} />],
      ['categories', 'Categories', <Box size={17} />],
      ['orders', 'Orders', <PackageCheck size={17} />],
    ] as [AdminTab, string, React.ReactNode][]).map(([key, title, icon]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{icon}{title}{key === 'orders' && pendingOrders > 0 && <span className="nav-count">{pendingOrders}</span>}</button>)}<Link to="/delivery"><Truck size={17} /> Due deliveries</Link></nav><Link className="back-store-link" to="/"><ArrowLeft size={16} /> Back to storefront</Link></aside>
    <section className="admin-content"><div className="admin-topbar"><div><span className="eyebrow">NORSTAR ADMIN</span><h1>{tab === 'overview' ? 'Store overview' : tab === 'products' ? 'Products' : tab === 'categories' ? 'Categories' : 'Customer orders'}</h1></div><div className="admin-topbar-actions"><span className="admin-live"><span /> Live store data</span><button className="admin-notification" aria-label="Notifications"><Bell size={16} /><i>{pendingOrders}</i></button><div className="admin-avatar" title="Administrator">NS</div></div></div>
      {loading ? <InlineLoading /> : <>
        {tab === 'overview' && <>
          <div className="admin-stats"><AdminStat icon={<CreditCard />} label="Total sales" value={formatPrice(totalRevenue)} note="Excluding cancelled orders" /><AdminStat icon={<PackageCheck />} label="Total orders" value={String(orders.length)} note={`${pendingOrders} awaiting confirmation`} /><AdminStat icon={<ShoppingBag />} label="Active products" value={String(products.filter((product) => product.active).length)} note={`${products.length} products in catalog`} /><AdminStat icon={<Box />} label="Collections" value={String(categories.length)} note="Store categories" /></div>
          <div className="admin-insights">
            <div className="admin-insight-card order-health"><div className="admin-insight-heading"><div><span className="eyebrow">ORDER HEALTH</span><h2>Fulfilment overview</h2></div><button className="text-link button-as-link" onClick={() => setTab('orders')}>View orders <ArrowRight size={14} /></button></div><div className="status-bars">{statusCounts.filter((item) => item.count > 0).map((item) => { const width = orders.length ? Math.max(8, (item.count / orders.length) * 100) : 0; return <button key={item.status} onClick={() => setTab('orders')}><span><i className={`status-dot status-${item.status}`} />{formatStatus(item.status)}</span><b>{item.count}</b><div className="status-bar-track"><i style={{ width: `${width}%` }} /></div></button> })}{orders.length === 0 && <span className="muted small">No order activity yet.</span>}</div></div>
            <div className="admin-insight-card stock-watch"><div className="admin-insight-heading"><div><span className="eyebrow">STOCK WATCH</span><h2>Low inventory</h2></div><button className="text-link button-as-link" onClick={() => setTab('products')}>Manage <ArrowRight size={14} /></button></div>{lowStockProducts.length ? <div className="stock-watch-list">{lowStockProducts.slice(0, 4).map((product) => <button key={product.id} onClick={() => { setEditingProduct(product); setShowProductForm(true) }}><img src={product.image_urls?.[0] || demoImage} alt="" /><span><b>{product.name}</b><small>{product.stock_quantity === 0 ? 'Out of stock' : `${product.stock_quantity} left in stock`}</small></span><ArrowRight size={14} /></button>)}</div> : <div className="stock-clear"><Check size={20} /><span><b>Stock looks healthy</b><small>No products need attention.</small></span></div>}</div>
          </div>
          <div className="admin-section-heading"><div><h2>Recent orders</h2><p>Schedule delivery dates and keep each order moving.</p></div><button className="text-link button-as-link" onClick={() => setTab('orders')}>View all orders <ArrowRight size={16} /></button></div>{orders.length ? <div className="admin-orders-preview">{orders.slice(0, 4).map((order) => <OrderCard key={order.id} order={order} admin onStatusChange={statusChange} onDeliveryDateChange={deliveryDateChange} savingDeliveryDate={savingDeliveryDateId === order.id} />)}</div> : <EmptyState title="Your first order is on its way" text="New customer orders will appear here." />}</>}
        {tab === 'products' && <><div className="admin-section-heading"><div><h2>Your product catalog</h2><p>Add, edit, and keep your product details up to date.</p></div><button className="button button-primary" onClick={() => { setEditingProduct(null); setShowProductForm(true) }}><Plus size={17} /> Add product</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Price</th><th>Inventory</th><th>Visibility</th><th /></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><div className="admin-product-cell"><img src={product.image_urls?.[0] || demoImage} alt="" /><span><b>{product.name}</b><small>{product.slug}</small></span></div></td><td>{formatPrice(product.price)}</td><td>{product.stock_quantity} in stock</td><td><span className={`visibility ${product.active ? 'visible' : 'hidden'}`}>{product.active ? 'Active' : 'Hidden'}</span></td><td className="table-actions"><button onClick={() => { setEditingProduct(product); setShowProductForm(true) }}>Edit</button><button className="danger-link" onClick={() => void deleteProduct(product)}>Delete</button></td></tr>)}</tbody></table>{!products.length && <EmptyState title="Your shelves are ready" text="Add a product to get started." />}</div></>}
        {tab === 'categories' && <><div className="admin-section-heading"><div><h2>Collections & categories</h2><p>Organize your products into collections shoppers can explore.</p></div><button className="button button-primary" onClick={() => { setEditingCategory(null); setShowCategoryForm(true) }}><Plus size={17} /> Add category</button></div><div className="admin-category-grid">{categories.map((category) => <div className="admin-category" key={category.id}><img src={category.image_url || categoryFallback(0)} alt="" /><div><b>{category.name}</b><small>/{category.slug}</small></div><button className="category-edit" onClick={() => { setEditingCategory(category); setShowCategoryForm(true) }}>Edit</button><button className="icon-btn" onClick={() => void deleteCategory(category)} aria-label={`Delete ${category.name}`}><Trash2 size={16} /></button></div>)}</div></>}
        {tab === 'orders' && <><div className="admin-section-heading"><div><h2>{orders.length} customer orders</h2><p>Set the delivery date and mark orders Out for Delivery when ready.</p></div></div>{orders.length ? <div className="admin-orders-preview">{orders.map((order) => <OrderCard key={order.id} order={order} admin onStatusChange={statusChange} onDeliveryDateChange={deliveryDateChange} savingDeliveryDate={savingDeliveryDateId === order.id} />)}</div> : <EmptyState title="No orders yet" text="Customer orders will appear here as soon as they're placed." />}</>}
      </>}
    </section>
    {showProductForm && <ProductEditor product={editingProduct} categories={categories} onClose={() => setShowProductForm(false)} onSaved={async () => { setShowProductForm(false); await reload() }} notify={notify} />}
    {showCategoryForm && <CategoryEditor category={editingCategory} onClose={() => setShowCategoryForm(false)} onSaved={async () => { setShowCategoryForm(false); await reload() }} notify={notify} />}
  </div>
}

function AdminStat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note: string }) {
  return <div className="admin-stat"><span className="admin-stat-icon">{icon}</span><span className="stat-label">{label}</span><strong>{value}</strong><small>{note}</small></div>
}

function ProductEditor({ product, categories, onClose, onSaved, notify }: {
  product: Product | null; categories: Category[]; onClose: () => void; onSaved: () => void; notify: (kind: Notice['kind'], text: string) => void
}) {
  const [form, setForm] = useState({
    name: product?.name ?? '', slug: product?.slug ?? '', description: product?.description ?? '',
    barcode: product?.barcode ?? '',
    price: product ? String(product.price) : '', compare_at_price: product?.compare_at_price ? String(product.compare_at_price) : '',
    category_id: product?.category_id ?? '', stock_quantity: product ? String(product.stock_quantity) : '0',
    image_urls: product?.image_urls ?? [], featured: product?.featured ?? false, active: product?.active ?? true,
  })
  const [file, setFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [imageError, setImageError] = useState('')
  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setSaving(true)
    let imageUrls = form.image_urls
    if (file) {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const path = `${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage.from('product-images').upload(path, file, { upsert: false })
      if (uploadError) { setSaving(false); notify('error', uploadError.message); return }
      const { data } = supabase.storage.from('product-images').getPublicUrl(path)
      imageUrls = [data.publicUrl, ...imageUrls]
    }
    const payload = {
      name: form.name.trim(), slug: form.slug.trim() || form.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description: form.description.trim(), price: Number(form.price), compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
      barcode: form.barcode.trim() || null,
      category_id: form.category_id || null, stock_quantity: Number(form.stock_quantity), image_urls: imageUrls, featured: form.featured, active: form.active,
    }
    const result = product
      ? await supabase.from('products').update(payload).eq('id', product.id)
      : await supabase.from('products').insert(payload)
    setSaving(false)
    if (result.error) notify('error', result.error.message)
    else { notify('success', product ? 'Product updated.' : 'Product added to your store.'); onSaved() }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}><section className="editor-modal"><div className="modal-heading"><div><span className="eyebrow">YOUR NORSTAR CATALOG</span><h2>{product ? 'Edit product' : 'Add a product'}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X /></button></div>
    <form className="editor-form" onSubmit={(event) => void save(event)}>
      <label className="full-field">Product name<input required value={form.name} onChange={(e) => { const name = e.target.value; setForm((current) => ({ ...current, name, slug: product ? current.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })) }} /></label>
      <label className="full-field">Product barcode <span className="optional">(required for delivery scans)</span><input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} autoComplete="off" /></label>
      <label>Slug<input required pattern="[a-z0-9-]+" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></label><label>Category<select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
      <label>Price (₹)<input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label><label>Compare-at price (₹)<input type="number" min="0" step="0.01" value={form.compare_at_price} onChange={(e) => setForm({ ...form, compare_at_price: e.target.value })} /></label>
      <label>Stock quantity<input required type="number" min="0" step="1" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} /></label>
      <label className="full-field">Description<textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
      <label className="full-field image-upload-label">Product image <span className="optional">(JPG, PNG, WebP · max 5 MB)</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const selected = e.target.files?.[0] ?? null; if (selected && selected.size > 5 * 1024 * 1024) { setImageError('Image must be 5 MB or less.'); setFile(null) } else { setImageError(''); setFile(selected) } }} />{imageError && <small className="field-error">{imageError}</small>}{form.image_urls[0] && <small>Current image will remain unless you upload another.</small>}</label>
      <div className="toggle-row"><label><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured pick</label><label><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Visible in store</label></div>
      <div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving || Boolean(imageError)}>{saving ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}{product ? 'Save changes' : 'Add product'}</button></div>
    </form>
  </section></div>
}

function CategoryEditor({ category, onClose, onSaved, notify }: {
  category: Category | null; onClose: () => void; onSaved: () => void; notify: (kind: Notice['kind'], text: string) => void
}) {
  const [name, setName] = useState(category?.name ?? '')
  const [description, setDescription] = useState(category?.description ?? '')
  const [imageUrl, setImageUrl] = useState(category?.image_url ?? '')
  const [saving, setSaving] = useState(false)
  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!supabase) return
    setSaving(true)
    const payload = {
      name: name.trim(), slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      description: description.trim(), image_url: imageUrl.trim(),
    }
    const result = category
      ? await supabase.from('categories').update(payload).eq('id', category.id)
      : await supabase.from('categories').insert(payload)
    setSaving(false)
    if (result.error) notify('error', result.error.message)
    else { notify('success', category ? 'Category updated.' : 'Category created.'); onSaved() }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}><section className="editor-modal small-modal"><div className="modal-heading"><div><span className="eyebrow">ORGANIZE YOUR FINDS</span><h2>{category ? 'Edit category' : 'Add a category'}</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close"><X /></button></div>
    <form className="editor-form" onSubmit={(event) => void save(event)}><label className="full-field">Category name<input required value={name} onChange={(e) => setName(e.target.value)} /></label><label className="full-field">Description<input value={description} onChange={(e) => setDescription(e.target.value)} /></label><label className="full-field">Image URL <span className="optional">(optional)</span><input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} /></label><div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : category ? 'Save changes' : 'Create category'}</button></div></form>
  </section></div>
}

function InlineLoading() {
  return <div className="inline-loading"><LoaderCircle className="spin" size={25} /><span>One moment, good things are on their way…</span></div>
}

function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-icon"><ShoppingBag size={24} /></div><h2>{title}</h2><p>{text}</p>{action}</div>
}

function NotFound() {
  return <div className="page-wrap not-found"><span className="eyebrow">THIS IS A LITTLE AWKWARD</span><h1>We can't find that page.</h1><p>Let's get you back to the good stuff.</p><Link to="/" className="button button-primary">Back to home <ArrowRight size={16} /></Link></div>
}

export default App
