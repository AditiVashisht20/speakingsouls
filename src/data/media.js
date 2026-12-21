// Curated Speaking Souls event photography (all from /public/images/gallery).
const g = (file) => `/images/gallery/${encodeURIComponent(file)}`;

export const HERO_IMAGE = {
  src: g('WhatsApp Image 2023-01-10 at 4.23.34 PM.jpeg'),
  alt: 'A performer smiling at the mic beside the Speaking Souls sign, with the audience in the foreground',
};

export const EXPERIENCES = [
  {
    id: 'comedy',
    title: 'Stand-up Comedy',
    description: 'Good jokes. Great company. Unforgettable nights.',
    image: g('_DSC6066.JPG'),
    alt: 'A comedian laughing into the microphone during a Speaking Souls night',
    position: '55% 35%',
  },
  {
    id: 'poetry',
    title: 'Poetry & Shayari',
    description: 'Words that express what hearts cannot.',
    image: g('Blr - Somara Cafe.JPG'),
    alt: 'A poet reciting shayari into a microphone in front of an audience',
    position: '50% 45%',
  },
  {
    id: 'openmic',
    title: 'Open Mics',
    description: 'A stage for every voice and every story.',
    image: g('Music munch more .JPG'),
    alt: 'An artist smiling at the mic under fairy lights at an open mic',
    position: '50% 40%',
  },
  {
    id: 'live',
    title: 'Live Experiences',
    description: 'Music, expression and moments worth remembering.',
    image: g('99767.jpg'),
    alt: 'An audience listening to a performer in a warmly lit venue',
    position: '40% 50%',
  },
];

export const ABOUT_COLLAGE = [
  { src: g('Bhopal Indore event.JPG'), alt: 'A poet reciting from a page at the Bhopal–Indore event', position: '62% 40%' },
  { src: g('1000061479.jpg'), alt: 'A singer and guitarist performing on a rooftop' },
  { src: g('3578.jpg'), alt: 'An audience seated on the floor, laughing with a performer' },
];

// Masonry gallery. `shape` controls the tile's aspect ratio.
export const GALLERY = [
  { src: g('153572.jpg'), alt: 'A poet performing at Roadies Koffeehouz', shape: 'wide' },
  { src: g('AYU_5287.JPG'), alt: 'Audience members smiling during a performance', shape: 'tall' },
  { src: g('148695.jpg'), alt: 'A storyteller performing to a seated audience', shape: 'square' },
  { src: g('Hyd Open Mic.jpg'), alt: 'Audience members clapping at the Hyderabad open mic', shape: 'wide' },
  { src: g('pf_1612791968.jpg'), alt: 'A rooftop audience at sunset', shape: 'tall' },
  { src: g('DSC09730 (1).JPG'), alt: 'A smiling audience member applauding', shape: 'wide' },
  { src: g('Social.JPG'), alt: 'Audience listening intently at SOCIAL', shape: 'square' },
  { src: g('IMG_2286.JPG'), alt: 'A storyteller at the mic under blue stage lights at The Cuckoo Club', shape: 'tall' },
  { src: g('Blr - post.jpg'), alt: 'Artists and audience together after a Bengaluru evening', shape: 'wide' },
  { src: g('IMG_9091.JPG'), alt: 'Friends sharing a laugh between performances', shape: 'square' },
];

export const FINAL_CTA_IMAGE = {
  src: g('_DSC6066.JPG'),
  alt: '',
};
