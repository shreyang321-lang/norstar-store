insert into public.categories (name, slug, description, image_url)
values
  (
    'Clothing',
    'clothing',
    'Comfortable everyday clothing and activewear.',
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85'
  ),
  (
    'Electronics',
    'electronics',
    'Useful tech and everyday electronics.',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85'
  ),
  (
    'Home & Tools',
    'home-tools',
    'Handy tools and thoughtful additions for your home.',
    'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85'
  ),
  (
    'Personal Care',
    'personal-care',
    'Simple care essentials for your daily routine.',
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'
  )
on conflict (slug) do nothing;

insert into public.products (
  category_id,
  name,
  slug,
  description,
  price,
  compare_at_price,
  image_urls,
  stock_quantity,
  featured,
  active
)
values
  (
    (select id from public.categories where slug = 'clothing'),
    'Classic Cotton T-Shirt',
    'classic-cotton-tshirt',
    'A soft, easy-to-style cotton crew-neck tee for everyday wear.',
    599,
    null,
    array['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85'],
    30,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'electronics'),
    'iPhone 16 · 128 GB',
    'iphone-16-128gb',
    'Apple iPhone 16 with 128 GB storage. Sample listing; verify model, availability, and current price before purchase.',
    69900,
    null,
    array['https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85'],
    8,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'clothing'),
    'Everyday Straight-Leg Pants',
    'everyday-straight-leg-pants',
    'Versatile straight-leg trousers designed for a comfortable everyday fit.',
    1299,
    null,
    array['https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85'],
    18,
    false,
    true
  ),
  (
    (select id from public.categories where slug = 'clothing'),
    'Northstar Active Jersey',
    'northstar-active-jersey',
    'Lightweight, breathable sports jersey for training, match days, and weekends.',
    899,
    null,
    array['https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=85'],
    24,
    true,
    true
  ),
  (
    (select id from public.categories where slug = 'home-tools'),
    'Adjustable Desk Light',
    'adjustable-desk-light',
    'A clean, adjustable desk lamp to brighten your reading nook or workspace.',
    1499,
    null,
    array['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=85'],
    12,
    false,
    true
  ),
  (
    (select id from public.categories where slug = 'home-tools'),
    'Mini Hot Glue Gun',
    'mini-hot-glue-gun',
    'Compact hot glue gun for small home, school, and craft projects. Use with care.',
    449,
    null,
    array['https://images.unsplash.com/photo-1581147036324-c1c5e1b4e8bd?auto=format&fit=crop&w=900&q=85'],
    15,
    false,
    true
  ),
  (
    (select id from public.categories where slug = 'personal-care'),
    'Daily Moisturizing Cream',
    'daily-moisturizing-cream',
    'A lightweight daily moisturizer for a simple, comfortable skincare routine.',
    499,
    null,
    array['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'],
    25,
    true,
    true
  )
on conflict (slug) do nothing;
