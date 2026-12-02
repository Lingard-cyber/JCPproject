export type ProductionService = {
  timeline: { title: string; description: string }[]
  slug: string
  name: string
  eyebrow: string
  summary: string
  description: string
  detailTitle: string
  ctaTitle: string
  scope: string[]
  image: string
  imageAlt: string
}

export const productionServices: ProductionService[] = [
  {
    slug: 'foto-produk',
    name: 'Foto Produk',
    eyebrow: 'Foto produk untuk brand dan bisnis',
    summary: 'Foto produk untuk katalog, toko online, dan materi promosi.',
    detailTitle: 'Foto produk yang konsisten di setiap kanal.',
    description: 'Kami menyesuaikan pencahayaan, latar, dan komposisi dengan karakter produk serta tempat foto akan digunakan. Arah visual dan format hasil disepakati sebelum produksi.',
    ctaTitle: 'Siapkan proyek foto produk Anda.',
    scope: ['Foto katalog dan e-commerce', 'Foto detail dan variasi produk', 'Visual produk untuk materi promosi'],
    timeline: [
      { title: 'Brief dan referensi', description: 'Tentukan tujuan foto, karakter produk, kanal penggunaan, serta referensi visual yang diinginkan.' },
      { title: 'Konsep dan persiapan produk', description: 'Sepakati latar, pencahayaan, komposisi, jumlah produk, dan kebutuhan properti sebelum sesi.' },
      { title: 'Sesi pemotretan', description: 'Ambil foto produk sesuai konsep, termasuk variasi sudut dan detail yang dibutuhkan.' },
      { title: 'Seleksi dan retouch', description: 'Pilih hasil terbaik lalu rapikan warna, pencahayaan, dan detail foto.' },
      { title: 'Serah terima', description: 'Terima foto final dalam ukuran dan format yang disepakati untuk katalog atau materi promosi.' },
    ],
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDW999IS7TfUmCaaOVbj7s8vQAYv-DcnRckGTAQk9Y9pAEloxNU01N_XIEeTQkhiPRhurlNmBNJUYoT9HvikNobYehB5ix1MrG2IqEmj9OEaYR9Vg7inWM1NXnPdFB93qHgpP2sL4DO1-aQ1IAQRAbYARop5ROryi56PzDFpG6bzdgjB_HiB9V00fWOUGnY5S6OdTzLMIMn5q5U4WBiDWP-dB8yFSb4UoQGyYaLIJA',
    imageAlt: 'Foto produk untuk kebutuhan katalog dan promosi brand',
  },
  {
    slug: 'foto-video-event',
    name: 'Foto & Video Event',
    eyebrow: 'Dokumentasi acara',
    summary: 'Foto dan video untuk seminar, gathering, peluncuran, konser, dan acara perusahaan.',
    detailTitle: 'Dokumentasi yang mengikuti alur acara.',
    description: 'Kami memetakan susunan acara dan momen utama sebelum liputan. Tim bekerja di lokasi untuk merekam suasana, pembicara, tamu, dan rangkaian acara tanpa menghambat kegiatan.',
    ctaTitle: 'Siapkan dokumentasi event Anda.',
    scope: ['Dokumentasi foto acara', 'Dokumentasi video dan highlight', 'Liputan seminar, gathering, dan peluncuran'],
    timeline: [
      { title: 'Pemetaan acara', description: 'Bahas rundown, lokasi, momen utama, kebutuhan foto atau video, dan hasil akhir yang diharapkan.' },
      { title: 'Koordinasi dan persiapan teknis', description: 'Tentukan titik liputan, akses tim, kebutuhan alat, serta alur koordinasi dengan panitia.' },
      { title: 'Liputan acara', description: 'Dokumentasikan suasana, pembicara, tamu, dan rangkaian acara tanpa mengganggu jalannya kegiatan.' },
      { title: 'Seleksi dan penyuntingan', description: 'Pilih momen terbaik, lalu olah foto dan video sesuai format dokumentasi atau highlight.' },
      { title: 'Pengiriman materi', description: 'Terima dokumentasi final dalam format yang disepakati untuk kebutuhan publikasi atau arsip.' },
    ],
    image: '/references/harga-event-confetti.jpg',
    imageAlt: 'Konfeti di atas kerumunan pada acara langsung',
  },
  {
    slug: 'portrait-corporate',
    name: 'Foto Portrait & Corporate',
    eyebrow: 'Portrait profesional',
    summary: 'Headshot, foto tim, dan portrait editorial untuk individu maupun perusahaan.',
    detailTitle: 'Portrait profesional untuk individu dan tim.',
    description: 'Sesi portrait mencakup arahan pose dan pencahayaan yang disesuaikan dengan kebutuhan profil, tim, atau publikasi perusahaan. Lokasi dan gaya foto dibahas sebelum sesi.',
    ctaTitle: 'Siapkan sesi portrait korporat Anda.',
    scope: ['Headshot dan portrait profesional', 'Foto tim dan lingkungan kerja', 'Portrait untuk profil dan publikasi perusahaan'],
    timeline: [
      { title: 'Tentukan kebutuhan portrait', description: 'Bahas jumlah orang, tujuan penggunaan, gaya visual, dan kesan yang ingin ditampilkan.' },
      { title: 'Rencana sesi', description: 'Sepakati lokasi, jadwal, pilihan latar, busana, dan kebutuhan pencahayaan.' },
      { title: 'Sesi foto dan arahan pose', description: 'Jalani pemotretan dengan arahan pose dan ekspresi yang sesuai untuk individu atau tim.' },
      { title: 'Pemilihan dan retouch', description: 'Pilih foto final, kemudian lakukan penyuntingan warna dan retouch seperlunya.' },
      { title: 'Serah terima', description: 'Terima file portrait dalam format dan ukuran yang sesuai dengan kanal penggunaannya.' },
    ],
    image: '/references/portrait-editorial.jpg',
    imageAlt: 'Portrait editorial studio dengan latar gelap',
  },
  {
    slug: 'brand-lifestyle',
    name: 'Brand & Lifestyle',
    eyebrow: 'Cerita visual brand',
    summary: 'Foto dan video untuk memperkenalkan brand lewat produk, suasana, dan cara penggunaannya.',
    detailTitle: 'Konten brand yang terasa dekat dengan audiens.',
    description: 'Kami menyusun konsep dan kebutuhan pengambilan gambar berdasarkan karakter brand serta kanal publikasinya. Produksi dapat mencakup foto, video pendek, atau materi kampanye.',
    ctaTitle: 'Siapkan kampanye brand Anda.',
    scope: ['Foto dan video campaign', 'Konten lifestyle untuk kanal digital', 'Visual brand untuk kebutuhan promosi'],
    timeline: [
      { title: 'Pahami karakter brand', description: 'Petakan audiens, pesan utama, produk, dan kanal publikasi yang akan dituju.' },
      { title: 'Susun konsep visual', description: 'Kembangkan mood, referensi, kebutuhan talent atau lokasi, dan daftar gambar.' },
      { title: 'Produksi konten', description: 'Ambil foto dan video sesuai konsep, dengan fokus pada suasana serta cara produk digunakan.' },
      { title: 'Penyuntingan dan adaptasi format', description: 'Pilih materi terbaik dan sesuaikan hasil edit dengan kebutuhan kanal digital.' },
      { title: 'Review dan serah terima', description: 'Tinjau hasil bersama, sepakati penyesuaian akhir, lalu terima materi siap publikasi.' },
    ],
    image: '/social/DQk5X_RgjM4.webp',
    imageAlt: 'Kampanye Villa Laria di area persawahan Yogyakarta',
  },
  {
    slug: 'komersial-iklan',
    name: 'Komersial & Iklan',
    eyebrow: 'Produksi konten komersial',
    summary: 'Produksi video iklan untuk TVC, kampanye digital, dan peluncuran produk.',
    detailTitle: 'Produksi iklan dari konsep hingga hasil akhir.',
    description: 'Kami membantu menyiapkan konsep, naskah, dan kebutuhan produksi sebelum pengambilan gambar. Setelah syuting, video disunting dan disiapkan sesuai format kanal yang dituju.',
    ctaTitle: 'Siapkan proyek iklan komersial Anda.',
    scope: ['Video iklan dan konten komersial', 'Foto untuk kampanye promosi', 'Materi visual untuk kanal digital'],
    timeline: [
      { title: 'Brief kampanye', description: 'Tentukan tujuan komunikasi, audiens, pesan, kanal tayang, dan kebutuhan materi.' },
      { title: 'Konsep dan naskah', description: 'Rancang ide kreatif, alur cerita, naskah, serta referensi visual untuk disetujui.' },
      { title: 'Pra-produksi', description: 'Siapkan jadwal, lokasi, talent, kru, properti, dan kebutuhan teknis berdasarkan konsep.' },
      { title: 'Produksi', description: 'Jalankan pengambilan gambar sesuai rencana produksi yang telah disepakati.' },
      { title: 'Editing dan finalisasi', description: 'Sunting materi, tinjau hasil, lakukan penyesuaian, lalu siapkan versi final untuk kanal tujuan.' },
    ],
    image: '/hero-studio-background.png',
    imageAlt: 'Kamera produksi dan lampu studio di lokasi pengambilan gambar',
  },
  {
    slug: 'company-profile-visual-digital',
    name: 'Company Profile & Visual Digital',
    eyebrow: 'Profil perusahaan',
    summary: 'Video company profile dan foto perusahaan untuk website, presentasi, dan media sosial.',
    detailTitle: 'Tampilkan tim dan cara kerja perusahaan Anda.',
    description: 'Kami menyusun wawancara, fasilitas, dan aktivitas kerja menjadi video profil yang mudah diikuti. Foto dan materi pendukung dapat disiapkan sesuai kebutuhan publikasi.',
    ctaTitle: 'Siapkan video company profile Anda.',
    scope: ['Video company profile', 'Foto perusahaan dan tim', 'Konten visual untuk website dan media sosial'],
    timeline: [
      { title: 'Pemetaan cerita perusahaan', description: 'Bahas profil, audiens, pesan utama, layanan, dan kanal publikasi yang dituju.' },
      { title: 'Susun alur dan kebutuhan produksi', description: 'Rancang outline, daftar wawancara, lokasi, aktivitas kerja, serta jadwal pengambilan gambar.' },
      { title: 'Pengambilan gambar', description: 'Rekam wawancara, fasilitas, tim, dan aktivitas perusahaan sesuai alur yang disepakati.' },
      { title: 'Penyuntingan dan review', description: 'Rangkai materi menjadi cerita visual, lalu tinjau dan sesuaikan bersama tim Anda.' },
      { title: 'Finalisasi dan serah terima', description: 'Siapkan video dan materi pendukung dalam format yang sesuai untuk website atau presentasi.' },
    ],
    image: '/social/DQydjeAk6e5.webp',
    imageAlt: 'Dokumentasi kegiatan di Universitas Gadjah Mada',
  },
]
