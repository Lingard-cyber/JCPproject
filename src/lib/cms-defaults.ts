import { productionServices } from '../app/layanan/services'
import { priceCategories } from '../app/harga/packages'
import { workSamples } from '../app/contoh-foto-video/samples'
import type { CmsContent } from './cms-types'

export const defaultCmsContent: CmsContent = {
  updatedAt: null,
  contact: {
    whatsappNumber: '6285600604388',
    instagramHandle: '@NORTH.PRODUCTION',
    instagramUrl: 'https://www.instagram.com/north.production/',
    locationLabel: 'Yogyakarta · Indonesia',
    copyrightText: '© 2025 PT Jogja Creative Production',
  },
  hero: {
    eyebrow: 'PHOTO & VIDEO PRODUCTION · YOGYAKARTA',
    titleLead: 'NORTH ',
    titleAccent: 'PRO',
    titleTail: 'DUCTION',
    description:
      'Layanan produksi foto dan video profesional untuk brand, perusahaan, hotel, dan event di Yogyakarta dan seluruh Indonesia.',
    primaryCtaLabel: 'Lihat Layanan',
    secondaryCtaLabel: 'Mulai Proyek',
    marqueeItems: [
      'VISUAL STORIES, MADE FOR EVERY BRAND',
      '✳',
      'PHOTO & VIDEO PRODUCTION',
      '✦',
      'YOGYAKARTA · INDONESIA',
      '✳',
    ],
  },
  about: {
    eyebrow: 'Tentang Kami',
    titleLineOne: 'Dari rencana',
    titleLineTwo: 'menjadi visual.',
    intro:
      'North Production adalah partner kreatif untuk kebutuhan produksi foto, video, dan konten visual profesional di Yogyakarta dan seluruh Indonesia.',
    linkLabel: 'Kenal Lebih Dekat',
    principles: [
      {
        title: 'RANCANG',
        description:
          'Setiap produksi berawal dari cerita dan tujuan yang jelas. Kami merancang arah visual bersama Anda sejak awal.',
      },
      {
        title: 'ABADIKAN',
        description:
          'Foto dan video kami dibuat dengan perhatian pada detail, suasana, dan momen yang ingin disampaikan.',
      },
      {
        title: 'HIDUPKAN',
        description:
          'Hasil akhirnya adalah visual yang membantu brand lebih mudah terhubung dengan audiensnya.',
      },
    ],
  },
  ctaBand: {
    eyebrow: 'Mulai Kolaborasi',
    headingPrefix: 'Punya proyek yang ingin ',
    headingEmphasis: 'diwujudkan?',
    description:
      'Ceritakan kebutuhan visual Anda kepada kami. Tim North Production siap merancang solusi kreatif untuk brand, bisnis, atau event Anda.',
    buttonLabel: 'Mulai Percakapan',
  },
  works: [
    {
      id: 'brand',
      num: '01',
      type: 'PHOTO PRODUCTION',
      title: 'Brand Lifestyle Shoot',
      src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=max&w=1600&q=90',
      alt: 'Brand lifestyle editorial shoot',
    },
    {
      id: 'corporate',
      num: '02',
      type: 'VIDEO PRODUCTION',
      title: 'Corporate Profile',
      src: 'https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?auto=format&fit=max&w=1400&q=90',
      alt: 'Corporate video production',
    },
    {
      id: 'event',
      num: '03',
      type: 'PHOTO PRODUCTION',
      title: 'Event Documentation',
      src: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=max&w=1400&q=90',
      alt: 'Event documentation photography',
    },
    {
      id: 'product',
      num: '04',
      type: 'PHOTO PRODUCTION',
      title: 'Product Visual Story',
      src: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=max&w=1400&q=90',
      alt: 'Product visual storytelling',
    },
    {
      id: 'commercial',
      num: '05',
      type: 'VIDEO PRODUCTION',
      title: 'Commercial Content',
      src: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=max&w=1400&q=90',
      alt: 'Commercial content production',
    },
  ],
  services: productionServices,
  priceCategories,
  workSamples,
  socialGallery: [
    {
      shortcode: 'DQd7UgJk8ea',
      image: '/social/DQd7UgJk8ea.webp',
      alt: 'Dokumentasi acara dan kebersamaan tim North Production',
      caption: 'Momen kebersamaan tim North Production dalam sebuah acara.',
    },
    {
      shortcode: 'DQycrvHk1XJ',
      image: '/social/DQycrvHk1XJ.webp',
      alt: 'Keluarga berfoto bersama pada upacara pengukuhan guru besar UGM',
      caption: 'Hari istimewa dalam pengukuhan Guru Besar Universitas Gadjah Mada.',
    },
    {
      shortcode: 'DQydjeAk6e5',
      image: '/social/DQydjeAk6e5.webp',
      alt: 'Para guru besar UGM berfoto bersama setelah upacara pengukuhan',
      caption: 'Mengabadikan suasana khidmat dan kebanggaan di Universitas Gadjah Mada.',
    },
    {
      shortcode: 'DQYMdZIk7dD',
      image: '/social/DQYMdZIk7dD.webp',
      alt: 'Momen wisuda bersama keluarga dan lulusan UGM',
      caption: 'Cerita di balik toga, senyum keluarga, dan perjalanan panjang yang akhirnya sampai di sini.',
    },
    {
      shortcode: 'DQk5X_RgjM4',
      image: '/social/DQk5X_RgjM4.webp',
      video: '/social/DQk5X_RgjM4.mp4',
      alt: 'Komunitas mengikuti kegiatan yoga bersama di ruang terbuka',
      caption: 'Bergerak dan bernapas bersama dalam kegiatan Komunitas Ayo Yoga.',
    },
    {
      shortcode: 'DQf-uuYgvBL',
      image: '/social/DQf-uuYgvBL.webp',
      video: '/social/DQf-uuYgvBL.mp4',
      alt: 'Promosi Villa Laria di kawasan Parangtritis, Yogyakarta',
      caption: 'Suasana tenang dan hamparan hijau di Villa Laria, Parangtritis, Yogyakarta.',
    },
    {
      shortcode: 'ClBFxaIAgmv',
      image: '/social/ClBFxaIAgmv.webp',
      video: '/social/ClBFxaIAgmv.mp4',
      alt: 'Suasana adegan film pendek di sebuah ruangan klasik',
      caption: 'Sepotong suasana dari produksi film pendek bersama North Production.',
    },
  ],
}
