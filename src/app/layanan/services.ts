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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCv1IIHnLIN1O3JKtfMOrYCwMhYB3lIAYx3Ehe9OxpawWHf7KGMymJpdEzY596bEVGKJ4jbf54uzntaH6MfgOBHlkQ5cxiVqgi7d8VfACdHRc4RLdWs5sLmBiugX4ueXXVjgs8aUjsfJ0mF8oze20QvUVsObAG6e539613YyMOwsODZxX3-y221A8dU69zHNQJSY8I47-UwaxE-aETL0v2uMkvbOHlIJiXzWOFmdnY',
    imageAlt: 'Suasana panggung dalam sebuah acara',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAouDsfwm7kPqRleZNtohp8Dax1Ai05bHzrO11rrJWkcm0KrZi-zTBgGUTZrdnA_yW9maycZOnnQS4vppl9AMcR6Q3O04c2zksljVry_-ANl8pTKmVlby2CKs340wAEpXTKLTE7QCq8J_xREqjXbkcJvjLYRhVNGUXya4G9Qmpf6-BwrHmfdKZ2mzPvZcYFIw_YG_rp-xW5g0g7xk9_6IkQjB0Fg72QRcKIYj0TkoY',
    imageAlt: 'Portrait editorial dengan pencahayaan natural',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEziX6mcNiC5ReES9ht9_5Z09emBXM2YysSI2tl3G18nznXJUUx0N_c0Rnbk6cMzEebeLL0AjHZPT_CuwoZGcMEf69-DYTeFgz9Ba3x6of8mHCgKbTt9gOngoy0GUrzRSL9Y0_7LrvaWnfbdxfvhXTfuuJ3ThDKl16Q5pcrvslHdS59JLqZ8239AhBQyyhTOJe7jhWOH5bgf5N4r_FuuhcFtULjtv4cbfjT6okcfA',
    imageAlt: 'Kampanye editorial brand dan lifestyle',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC7Rj2N4Z5s5aUPUxDdFt0QTeTjLTXk4Z4zceiwcq1PQv4gCwftBanYKSbSaQDXSL9Tzlk1Zb8e08C1eszD1Re6KvbElsycCrPlToELAEuBPW8d4Q3mudhnvZII8gg1gn2Z1DbRZK14d8N2si5SARxEuo_Kq64DE5_M2p0HjVRRk1GzKozTi8QYl0m6qOoco7lrhHhnVkaAseXQ07L_G0Y6r8GsIkSo1vzECCSr4Sk',
    imageAlt: 'Persiapan produksi komersial dengan kamera dan lampu',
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
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBrIYyCSj0FUzGnUM0PZKre5BmO7aDXT1nEAnEXa6dqhM1Ce4wXzazOrjRElJVZ7fQqC2x1N0635yVl0mDUuygYSdiDMhm_et2WM2u2uObrfzINcJsnoi_DDM_W7qCvNYMNwxlGhL2WB0LW4cap8Ft4M5ZasGsKi1esLrlMVegCLL0IJ8SSaSnghc_nAeh301Lk1taIK_ckUlGAkUYTt97f44ewaSb50DejQQ4inAs',
    imageAlt: 'Kamera profesional saat produksi video',
  },
]
