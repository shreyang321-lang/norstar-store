insert into public.categories (name, slug, description, image_url)
values
  ('Electronics', 'electronics', 'Audio, charging, and smart devices.', 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=900&q=85'),
  ('Mobiles & computers', 'mobiles-computers', 'Phones, computing, and useful accessories.', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85'),
  ('Men''s fashion', 'mens-fashion', 'Everyday clothing, shoes, and accessories.', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85'),
  ('Women''s fashion', 'womens-fashion', 'Clothing, bags, shoes, and jewellery.', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85'),
  ('Home appliances', 'home-appliances', 'Useful appliances for everyday home life.', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=85'),
  ('Kitchen', 'kitchen', 'Helpful kitchen and dining essentials.', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=900&q=85'),
  ('Home & decor', 'home-decor', 'Comfort and character for your home.', 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85'),
  ('Beauty & care', 'beauty-care', 'Daily personal care and beauty essentials.', 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'),
  ('Sports & fitness', 'sports-fitness', 'Gear for movement, training, and play.', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=85'),
  ('Kids, books & more', 'kids-books-more', 'Toys, stationery, reading, and travel finds.', 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=85')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url;

with catalog(category_slug, name, price) as (
  values
    ('electronics', 'Wireless earbuds', 999), ('electronics', 'Neckband', 799), ('electronics', 'Smartwatch', 1499), ('electronics', 'Power bank', 899), ('electronics', 'Bluetooth speaker', 1199), ('electronics', 'Wired earphones', 299), ('electronics', 'Fast charger', 499), ('electronics', 'USB-C cable', 199), ('electronics', 'Wireless mouse', 399), ('electronics', 'Keyboard', 599),
    ('mobiles-computers', 'Budget 5G phone', 11999), ('mobiles-computers', 'Back cover', 199), ('mobiles-computers', 'Tempered glass', 149), ('mobiles-computers', 'Tablet', 13999), ('mobiles-computers', 'Basic laptop', 32999), ('mobiles-computers', 'Pen drive 64 GB', 449), ('mobiles-computers', 'Memory card 128 GB', 899), ('mobiles-computers', 'Wi-Fi router', 1299), ('mobiles-computers', 'Laptop stand', 499), ('mobiles-computers', 'Phone holder', 249),
    ('mens-fashion', 'T-shirt', 349), ('mens-fashion', 'Casual shirt', 549), ('mens-fashion', 'Jeans', 799), ('mens-fashion', 'Track pants', 449), ('mens-fashion', 'Hoodie', 699), ('mens-fashion', 'Kurta', 599), ('mens-fashion', 'Sports shoes', 999), ('mens-fashion', 'Sandals', 499), ('mens-fashion', 'Leather belt', 299), ('mens-fashion', 'Wallet', 349),
    ('womens-fashion', 'Saree', 699), ('womens-fashion', 'Kurti', 449), ('womens-fashion', 'Kurta set', 999), ('womens-fashion', 'Leggings', 299), ('womens-fashion', 'Top', 349), ('womens-fashion', 'Jeans', 699), ('womens-fashion', 'Handbag', 599), ('womens-fashion', 'Flat sandals', 399), ('womens-fashion', 'Jewellery set', 299), ('womens-fashion', 'Dupatta', 249),
    ('home-appliances', 'Mixer grinder', 2499), ('home-appliances', 'Electric kettle', 699), ('home-appliances', 'Steam iron', 899), ('home-appliances', 'Induction cooktop', 1999), ('home-appliances', 'Room heater', 1499), ('home-appliances', 'Ceiling fan', 1699), ('home-appliances', 'Water purifier', 7999), ('home-appliances', 'Air fryer', 3999), ('home-appliances', 'Sandwich maker', 899), ('home-appliances', 'Vacuum cleaner', 3499),
    ('kitchen', 'Pressure cooker', 1299), ('kitchen', 'Non-stick pan set', 999), ('kitchen', 'Water bottle set', 399), ('kitchen', 'Lunch box', 449), ('kitchen', 'Storage containers', 499), ('kitchen', 'Dinner set', 1499), ('kitchen', 'Knife set', 299), ('kitchen', 'Vegetable chopper', 249), ('kitchen', 'Spice rack', 399), ('kitchen', 'Coffee mugs', 349),
    ('home-decor', 'Double bedsheet', 499), ('home-decor', 'Blanket', 899), ('home-decor', 'Pillow set', 449), ('home-decor', 'Curtains', 599), ('home-decor', 'Wall clock', 399), ('home-decor', 'LED string lights', 199), ('home-decor', 'Doormat', 199), ('home-decor', 'Wall stickers', 249), ('home-decor', 'Study table', 1999), ('home-decor', 'Office chair', 3499),
    ('beauty-care', 'Face wash', 199), ('beauty-care', 'Sunscreen', 399), ('beauty-care', 'Shampoo', 349), ('beauty-care', 'Body lotion', 299), ('beauty-care', 'Lipstick', 249), ('beauty-care', 'Perfume', 499), ('beauty-care', 'Beard trimmer', 899), ('beauty-care', 'Hair dryer', 699), ('beauty-care', 'Hair straightener', 999), ('beauty-care', 'Makeup kit', 599),
    ('sports-fitness', 'Yoga mat', 449), ('sports-fitness', 'Dumbbell set', 999), ('sports-fitness', 'Skipping rope', 149), ('sports-fitness', 'Cricket bat', 899), ('sports-fitness', 'Football', 499), ('sports-fitness', 'Badminton set', 599), ('sports-fitness', 'Resistance bands', 299), ('sports-fitness', 'Bicycle', 6999), ('sports-fitness', 'Gym bag', 449), ('sports-fitness', 'Fitness band', 1299),
    ('kids-books-more', 'School backpack', 599), ('kids-books-more', 'Building blocks', 399), ('kids-books-more', 'Remote control car', 699), ('kids-books-more', 'Soft toy', 349), ('kids-books-more', 'Board game', 299), ('kids-books-more', 'Notebook pack', 249), ('kids-books-more', 'Pen set', 149), ('kids-books-more', 'Paperback novel', 299), ('kids-books-more', 'Baby diapers', 699), ('kids-books-more', 'Trolley suitcase', 1999)
),
prepared as (
  select
    c.id as category_id,
    catalog.name,
    c.slug || '-' || trim(both '-' from regexp_replace(lower(catalog.name), '[^a-z0-9]+', '-', 'g')) as slug,
    'Estimated sample price. Verify product specifications, availability, and final price before ordering.' as description,
    catalog.price,
    array[c.image_url] as image_urls,
    row_number() over () <= 8 as featured
  from catalog
  join public.categories c on c.slug = catalog.category_slug
)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price,
  image_urls, stock_quantity, featured, active
)
select category_id, name, slug, description, price, null, image_urls, 10, featured, true
from prepared
on conflict (slug) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  image_urls = excluded.image_urls,
  featured = excluded.featured,
  active = true;
