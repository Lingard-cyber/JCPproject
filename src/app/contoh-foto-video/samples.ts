export type WorkSample = {
  slug: string
  label: string
  title: string
  description: string
  context: string
  details: { title: string; description: string; tags: string[] }[]
  facts: { label: string; value: string }[]
  gallery: { src: string; alt: string; caption: string }[]
  src: string
  alt: string
}

const stockPhoto = (path: string, alt: string, caption: string) => ({
  src: `https://images.unsplash.com/${path}?auto=format&fit=crop&w=1200&q=85`,
  alt,
  caption,
})

export const workSamples: WorkSample[] = [
  {
    slug: 'portrait-editorial',
    label: 'Portrait editorial',
    title: 'Portrait dengan karakter',
    description: 'Pendekatan portrait untuk personal branding, editorial, dan profil profesional.',
    context: 'Pendekatan portrait untuk personal branding, editorial, dan profil profesional. Gaya, lokasi, dan kebutuhan hasil akhir dibahas bersama sebelum produksi agar sesuai dengan brief dan kanal publikasi.',
    details: [
      { title: 'Konsep dan arahan visual', description: 'Setiap sesi dimulai dari karakter yang ingin ditampilkan. Moodboard, pilihan wardrobe, dan arahan pose dirancang untuk menjaga hasil tetap autentik.', tags: ['Moodboard review', 'Pose coaching', 'Lighting design'] },
      { title: 'Format foto dan video', description: 'Format hasil menyesuaikan kanal publikasi, dari portrait profesional hingga materi editorial untuk media digital.', tags: ['Portrait high-res', 'Social crop 4:5 & 1:1', 'Web compressed delivery'] },
      { title: 'Lokasi serta kebutuhan produksi', description: 'Sesi dapat dilakukan di studio, kantor, maupun lokasi pilihan dengan pencahayaan dan set yang disiapkan sesuai konsep.', tags: ['Studio Yogyakarta', 'Mobile studio kit', 'Pengarahan lokasi'] },
    ],
    facts: [{ label: 'Standar', value: 'Medium Format 4K/8K' }, { label: 'Lighting', value: 'High-Fashion Studio Setup' }, { label: 'Color grade', value: 'Editorial Color Chemistry' }],
    gallery: [
      stockPhoto('photo-1506863530036-1efeddceb993', 'Potret monokrom seorang perempuan mengenakan kalung', 'Potret monokrom'),
      stockPhoto('photo-1786878966640-c3133c9a00a3', 'Seseorang berambut panjang dan berkacamata menghadap kamera', 'Portrait dengan kacamata'),
      stockPhoto('photo-1568038479111-87bf80659645', 'Close-up seseorang dengan rambut pirang', 'Potret close-up'),
      stockPhoto('photo-1684598273417-2d07e1429a6c', 'Potret hitam putih seorang perempuan dengan mata terpejam', 'Potret dengan mata terpejam'),
      stockPhoto('flagged/photo-1555604858-34f65cfdc1db', 'Potret fotografi monokrom seorang perempuan', 'Portrait hitam putih'),
      stockPhoto('photo-1532074205216-d0e1f4b87368', 'Perempuan mengenakan atasan hitam dalam sesi portrait', 'Portrait dengan atasan hitam'),
    ],
    src: '/references/portrait-editorial.jpg',
    alt: 'Portrait editorial dengan pencahayaan natural',
  },
  {
    slug: 'produksi-video',
    label: 'Produksi video',
    title: 'Produksi video brand',
    description: 'Materi video yang disiapkan untuk memperkenalkan produk, layanan, atau perusahaan.',
    context: 'Produksi video merangkum karakter brand dalam cerita yang mudah diikuti. Gagasan, ritme, dan format tayang disesuaikan dengan audiens serta kanal distribusi.',
    details: [
      { title: 'Cerita dan arahan produksi', description: 'Kami menyusun brief menjadi konsep, treatment, dan alur visual yang jelas sebelum pengambilan gambar.', tags: ['Creative treatment', 'Storyboard', 'Production planning'] },
      { title: 'Format untuk setiap kanal', description: 'Materi utama dapat diturunkan menjadi potongan pendek sesuai kebutuhan website, presentasi, dan media sosial.', tags: ['Master video', 'Social cutdown', 'Subtitle'] },
      { title: 'Tim dan perlengkapan', description: 'Komposisi kru dan perlengkapan mengikuti skala produksi dan kebutuhan gambar.', tags: ['Camera crew', 'Lighting setup', 'Audio recording'] },
    ],
    facts: [{ label: 'Format', value: 'Video campaign' }, { label: 'Produksi', value: 'Kru profesional' }, { label: 'Distribusi', value: 'Multi-kanal' }],
    gallery: [
      stockPhoto('photo-1485846234645-a62644f84728', 'Papan clapperboard di lokasi produksi film', 'Persiapan pengambilan gambar'),
      stockPhoto('photo-1497015289639-54688650d173', 'Seseorang duduk di depan rak buku', 'Wawancara di ruang baca'),
      stockPhoto('photo-1612544409025-e1f6a56c1152', 'Kru film bekerja di soundstage dengan lampu dan kamera', 'Kru di soundstage'),
      stockPhoto('photo-1490971688337-f2c79913ea7d', 'Seseorang menggunakan kamera untuk mengambil gambar', 'Pengambilan gambar dengan kamera'),
      stockPhoto('photo-1496559249665-c7e2874707ea', 'Seseorang memotret pria lain', 'Mengambil gambar subjek'),
      stockPhoto('photo-1696332415657-9fbe802a8875', 'Beberapa orang berdiri di depan kamera', 'Produksi dengan kamera dan kru'),
    ],
    src: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=crop&w=1400&q=85',
    alt: 'Kamera saat produksi video',
  },
  {
    slug: 'dokumentasi-event',
    label: 'Dokumentasi event',
    title: 'Momen acara dalam cerita visual',
    description: 'Dokumentasi suasana, rangkaian kegiatan, dan momen penting sebuah acara.',
    context: 'Dokumentasi acara menangkap suasana, interaksi, dan momen penting tanpa mengganggu jalannya kegiatan. Hasilnya disiapkan agar mudah dibagikan kepada peserta maupun audiens brand.',
    details: [
      { title: 'Momen utama dan suasana acara', description: 'Rundown menjadi panduan liputan agar momen penting dan interaksi peserta terabadikan.', tags: ['Rundown review', 'Key moment coverage', 'Guest candid'] },
      { title: 'Output untuk publikasi', description: 'Pilihan foto dan highlight video dapat disesuaikan untuk laporan, media sosial, dan publikasi pasca acara.', tags: ['Same-day edit', 'Social highlights', 'Web gallery'] },
      { title: 'Kru menyesuaikan skala acara', description: 'Jumlah titik liputan dan personel disesuaikan dengan venue, jadwal, dan kebutuhan dokumentasi.', tags: ['Multi-camera', 'Stage coverage', 'Mobile crew'] },
    ],
    facts: [{ label: 'Liputan', value: 'Multi-momen' }, { label: 'Format', value: 'Foto & video' }, { label: 'Hasil', value: 'Siap dibagikan' }],
    gallery: [
      stockPhoto('photo-1470229722913-7c0e2dbbafd3', 'Panggung dengan lampu di hadapan penonton', 'Suasana panggung dan penonton'),
      stockPhoto('photo-1501281668745-f7f57925c3b4', 'Penonton merekam konser dengan ponsel dari dekat panggung', 'Momen konser'),
      stockPhoto('photo-1565035010268-a3816f98589a', 'Penonton menyaksikan band di atas panggung', 'Penampilan musik'),
      stockPhoto('photo-1575029645663-d8faa1ac2880', 'Orang-orang berkumpul di dalam ruangan dengan pencahayaan acara', 'Suasana dalam ruangan'),
      stockPhoto('photo-1773829020694-413e879d2957', 'Pembicara tampil di hadapan audiens auditorium', 'Presentasi di auditorium'),
      stockPhoto('photo-1606744038221-5e0fa1c68fe6', 'Pria mengenakan setelan hitam berdiri di atas panggung', 'Pembicara di panggung'),
    ],
    src: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85',
    alt: 'Suasana dokumentasi acara',
  },
  {
    slug: 'visual-produk',
    label: 'Visual produk',
    title: 'Foto untuk katalog dan promosi',
    description: 'Visual produk dengan komposisi yang mendukung karakter dan kebutuhan publikasi brand.',
    context: 'Visual produk dirancang agar bentuk, material, dan detail mudah dikenali. Pendekatan pencahayaan dan styling mengikuti karakter produk serta kebutuhan publikasinya.',
    details: [
      { title: 'Komposisi produk', description: 'Sudut pengambilan dan detail dipilih untuk menampilkan fungsi serta kualitas produk dengan jelas.', tags: ['Product hero', 'Detail macro', 'Catalog framing'] },
      { title: 'Format digital dan katalog', description: 'File akhir disiapkan mengikuti kebutuhan crop dan spesifikasi kanal yang akan digunakan.', tags: ['E-commerce', 'Social format', 'High-resolution'] },
      { title: 'Set dan styling', description: 'Latar, properti, dan styling ditentukan berdasarkan karakter visual brand.', tags: ['Studio setup', 'Props styling', 'Color consistency'] },
    ],
    facts: [{ label: 'Format', value: 'Katalog & digital' }, { label: 'Gaya', value: 'Studio / lifestyle' }, { label: 'Hasil', value: 'High-resolution' }],
    gallery: [
      stockPhoto('photo-1545242640-7c9e9cc07d23', 'Kamera video dan payung pencahayaan untuk pemotretan', 'Kamera dan pencahayaan'),
      stockPhoto('photo-1655199153917-5f909ea93e99', 'Kamera diletakkan di atas kursi putih', 'Perlengkapan kamera'),
      stockPhoto('photo-1603219225728-0c9e319d2373', 'Tripod dan tas kamera di atas meja kayu', 'Tripod dan tas kamera'),
      stockPhoto('photo-1514569369508-d2a48d3a423c', 'Botol parfum merah sebagai objek foto produk', 'Foto produk parfum'),
      stockPhoto('photo-1643797517714-a273548abc3c', 'Botol parfum di atas permukaan kain', 'Styling produk parfum'),
      stockPhoto('photo-1676951448427-81be1ed4530e', 'Botol parfum di atas meja', 'Komposisi produk'),
    ],
    src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1400&q=85',
    alt: 'Perlengkapan kamera untuk produksi visual produk',
  },
  {
    slug: 'produksi-komersial',
    label: 'Produksi komersial',
    title: 'Konten kampanye dan iklan',
    description: 'Persiapan visual untuk materi promosi dan kampanye di kanal digital.',
    context: 'Konten komersial menghubungkan pesan brand dengan visual yang mudah diingat. Setiap elemen produksi diarahkan berdasarkan tujuan kampanye dan format penayangannya.',
    details: [
      { title: 'Konsep kampanye', description: 'Brief diterjemahkan menjadi arah kreatif, treatment, dan kebutuhan produksi yang terukur.', tags: ['Creative direction', 'Campaign treatment', 'Storyboard'] },
      { title: 'Versi tayang yang fleksibel', description: 'Satu produksi dapat menghasilkan beberapa versi materi untuk kanal dan durasi yang berbeda.', tags: ['Hero film', 'Short-form edit', 'Multi-ratio delivery'] },
      { title: 'Dukungan tim produksi', description: 'Kru, talent, dan lokasi disesuaikan agar visual kampanye konsisten dengan brand.', tags: ['Production crew', 'Talent direction', 'Location scouting'] },
    ],
    facts: [{ label: 'Tujuan', value: 'Brand campaign' }, { label: 'Format', value: 'Film & stills' }, { label: 'Distribusi', value: 'Digital / TVC' }],
    gallery: [
      stockPhoto('photo-1632187989763-c9c620420b4d', 'Sekelompok orang bekerja di sekitar kamera produksi', 'Tim produksi di lokasi'),
      stockPhoto('photo-1790443756221-203fa7cabe8f', 'Billboard kampanye perawatan kulit dengan tiga model', 'Kampanye produk perawatan kulit'),
      stockPhoto('photo-1612130536441-95ece5dcbb86', 'Seseorang memotret pria dengan ponsel', 'Pengambilan konten kampanye'),
      stockPhoto('photo-1566856528816-1be8611c8585', 'Kamera dalam foto monokrom', 'Detail kamera produksi'),
      stockPhoto('photo-1695014192203-291edf9e4842', 'Sekelompok orang berdiri mengelilingi kamera', 'Kolaborasi di lokasi syuting'),
      stockPhoto('photo-1758613655198-4ec323049b01', 'Model berpose untuk fotografer di studio', 'Pemotretan model di studio'),
    ],
    src: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=85',
    alt: 'Persiapan produksi komersial',
  },
]
