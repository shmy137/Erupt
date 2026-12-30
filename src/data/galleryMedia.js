/**
 * Single source of truth for the Work media gallery.
 *
 * Every item carries:
 * - id        : unique key for React lists and single-video-at-a-time tracking
 * - type      : 'image' | 'video'
 * - src       : full media URL — images load this full-size file when expanded to the
 *               preview modal; videos request it ONLY after the user clicks play
 *               (no <video> element or video request is created before that click)
 * - thumbnail : lightweight WebP poster shown on carousel cards (and <video poster>)
 * - alt       : descriptive alt text (also labels play / preview buttons)
 * - width     : intrinsic pixel width  (reserves aspect ratio to prevent layout shift)
 * - height    : intrinsic pixel height (reserves aspect ratio to prevent layout shift)
 * - title     : short caption used for button aria-labels and the full-screen preview dialog
 *
 * Migrating to Cloudinary (or any CDN):
 * Only edit `src` and `thumbnail` strings below — components need zero changes.
 * - Images: `thumbnail` = small WebP, `src` = larger optimized image. Example:
 *   thumbnail: 'https://res.cloudinary.com/<cloud>/image/upload/f_webp,q_auto,w_640/<public_id>.jpg'
 *   src:       'https://res.cloudinary.com/<cloud>/image/upload/f_auto,q_auto,w_1600/<public_id>.jpg'
 * - Videos: `src` = MP4 delivery URL, `thumbnail` = poster image (use `so_2` in delivery
 *   options or a uploaded poster asset if you want a specific frame):
 *   src:       'https://res.cloudinary.com/<cloud>/video/upload/f_mp4,q_auto,w_720/<public_id>.mp4'
 *   thumbnail: 'https://res.cloudinary.com/<cloud>/video/upload/f_webp,q_auto,w_640/<public_id>.jpg'
 * - Keep `width` and `height` matching the asset dimensions so layout never shifts.
 *
 * Local FFmpeg optimization (`npm run optimize:media`, script in scripts/optimize-media.mjs):
 * Writes to public/media without touching originals. To use local optimized outputs,
 * point `src` at them by `id` (which is the slug used in filenames):
 * - image `src` -> `/media/images/<id>.webp`
 * - video `src` -> `/media/videos/<id>.mp4`
 * Video `thumbnail` fields can point to `/media/thumbs/<id>.webp`, which the script also creates.
 */
export const galleryMedia = [
  {
    id: 'door-gallery-final-out',
    type: 'video',
    src: 'https://res.cloudinary.com/h5qrrchv/video/upload/v1798620846/DOOR_GALLERY_FINAL_OUT.mp4',
    thumbnail: '/media/thumbs/door-gallery-final-out.webp',
    alt: 'Door Gallery brand showcase vertical video',
    width: 1080,
    height: 1920,
  },
  {
    id: 'acca-pm-schedule',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621831/Acca_PM_schedule.jpg.jpg',
    alt: 'ACCA December 2026 PM online class schedule poster for faculty Muhammed Safwan',
    width: 2490,
    height: 3113,
  },
  {
    id: 'fragrance-giveaway',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621833/Fragrance_Giveaway.jpg.jpg',
    alt: 'Enso Paris fragrance giveaway campaign poster featuring Blue Legend Noir and Sunset Crush perfumes',
    width: 2480,
    height: 3508,
  },
  {
    id: 'final-itm-mba',
    type: 'video',
    src: 'https://res.cloudinary.com/h5qrrchv/video/upload/v1798645121/Final_Itm_Mba.mp4',
    thumbnail: '/media/thumbs/final-itm-mba.webp',
    alt: 'ITM MBA admissions campaign vertical video ad',
    width: 1080,
    height: 1920,
  },
  {
    id: 'astuto-hiring',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621831/Astuto_Hiring.jpg.jpg',
    alt: 'Hiring poster for Astuto Solutions recruiting audit associates and trainees',
    width: 2490,
    height: 3113,
  },
  {
    id: 'idha-1010-copy',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621833/IDHA_1010_copy.jpg.jpg',
    alt: 'ITM International Diploma in Hospital Administration course poster in association with Transorze',
    width: 3000,
    height: 3000,
  },
  {
    id: 'final-ad-itm-ias-1',
    type: 'video',
    src: 'https://res.cloudinary.com/h5qrrchv/video/upload/v1798645130/Final_Ad_Itm_Ias_1.mp4',
    thumbnail: '/media/thumbs/final-ad-itm-ias-1.webp',
    alt: 'ITM IAS admissions campaign vertical video ad',
    width: 1080,
    height: 1920,
  },
  {
    id: 'onam-mba01-copy',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621839/onam_mba01_copy.jpg.jpg',
    alt: 'ITM MBA Onam greeting poster design',
    width: 1080,
    height: 1440,
  },
  {
    id: 'Laba-salt&Chilli-powder',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621840/WhatsApp_Image_2026-12-28_at_3.28.48_PM.jpg',
    alt: 'Alba Industries Laba Cryst product label and packaging design',
    width: 2047,
    height: 2560,
  },
  {
    id: 'Upcode',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621841/WhatsApp_Image_2026-12-28_at_3.28.51_PM.jpg',
    alt: 'Upcode 30-day software development course promotional poster',
    width: 1080,
    height: 1320,
  },
  {
    id: 'rack-walk-1',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621842/WhatsApp_Image_2026-12-28_at_3.28.52_PM_3.jpg',
    alt: 'Mr, Miss and Kidz Kerala Grand Icon 2025 celebrity guests poster by Walk Fashion and Events',
    width: 1280,
    height: 1600,
  },
  {
    id: 'rack-walk-2',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621843/WhatsApp_Image_2026-12-28_at_3.28.52_PM.jpg',
    alt: 'Walk Fashion and Events model hunt poster for Mr, Miss and Kidz Grand Icon',
    width: 1080,
    height: 1080,
  },
  {
    id: 'rack-walk-3',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621841/WhatsApp_Image_2026-12-28_at_3.28.51_PM_2.jpg',
    alt: 'Fashion event poster inviting models with grooming, costume and choreography details',
    width: 1600,
    height: 1600,
  },
  {
    id: 'laba-collection',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621840/WhatsApp_Image_2026-12-28_at_3.28.50_PM_1.jpg',
    alt: 'Laba authentic taste product label design for Alba Industries, Kannur',
    width: 1024,
    height: 1280,
  },
  {
    id: 'ITM-Childerens-Day',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621844/WhatsApp_Image_2026-12-28_at_3.28.53_PM_3.jpg',
    alt: "Happy Children's Day greeting poster design with inspirational quote",
    width: 1080,
    height: 1440,
  },
  {
    id: 'Debut-26',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621846/WhatsApp_Image_2026-12-28_at_3.28.54_PM.jpg',
    alt: 'Event poster for ITM College of Arts and Science venue announcement',
    width: 1086,
    height: 1448,
  },
  {
    id: 'ITM-onam',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621847/WhatsApp_Image_2026-12-28_at_3.28.55_PM_1.jpg',
    alt: 'ITM MBA festive greeting poster design',
    width: 1080,
    height: 1440,
  },
  {
    id: 'yummy-bites',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621847/WhatsApp_Image_2026-12-28_at_3.28.55_PM_2.jpg',
    alt: 'Indian Bite Restaurant menu and contact promotional poster for Abu Dhabi location',
    width: 1080,
    height: 1350,
  },
  {
    id: 'Coming-soon',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621851/WhatsApp_Image_2026-12-28_at_3.28.55_PM.jpg',
    alt: 'Brand campaign creative design from the studio portfolio',
    width: 1080,
    height: 1440,
  },
  {
    id: 'acca-pm-rate',
    type: 'image',
    src: 'https://res.cloudinary.com/h5qrrchv/image/upload/v1798621830/Acca-PM-rate.jpg.jpg',
    alt: 'ACCA online class December 2026 course fee and special offer poster for Muhammed Safwan',
    width: 2490,
    height: 3113,
  },
]
