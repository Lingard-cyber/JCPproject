-- Jalankan di Supabase SQL Editor untuk memperbarui foto 6 layanan North Production
update public.services
set
  image = v.image,
  image_alt = v.image_alt,
  updated_at = now()
from (
  values
    ('foto-produk', '/services/foto-produk.jpg', 'Botol serum kaca amber di atas alas kayu dengan bayangan daun hangat'),
    ('foto-video-event', '/services/foto-video-event.jpg', 'Penonton menyaksikan panggung acara dengan latar cahaya bokeh hangat di ruang gelap'),
    ('portrait-corporate', '/services/portrait-corporate.jpg', 'Portrait eksekutif profesional dalam blazer abu-abu di samping dinding oranye terakota'),
    ('brand-lifestyle', '/services/brand-lifestyle.jpg', 'Sesi editorial fesyen mantel hangat dan tas clutch bermotif untuk gaya hidup brand'),
    ('komersial-iklan', '/services/komersial-iklan.jpg', 'Kru produksi dan operator kamera sinema di set studio bata dengan lampu sorot hangat'),
    ('company-profile-visual-digital', '/services/company-profile-visual-digital.jpg', 'Tim mempresentasikan profil visual perusahaan di layar laptop di atas meja kayu')
) as v(slug, image, image_alt)
where public.services.slug = v.slug;
