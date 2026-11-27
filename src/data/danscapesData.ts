export interface OptimizedPhoto {
  id: string;
  baseName: string;
  widths: number[];
  aspectWidth: number;
  aspectHeight: number;
  alt: string;
  caption: string;
  sourceType: 'genuine' | 'editorial';
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  highlights: string[];
  ctaLabel: string;
  photo: OptimizedPhoto;
  featured?: boolean;
}

export interface QualificationItem {
  level: string;
  title: string;
  area: string;
}

export interface StrengthItem {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
}

export const BUSINESS_INFO = {
  name: 'Danscapes Landscapes',
  shortName: 'Danscapes',
  phoneDisplay: '0422 746 580',
  phoneHref: 'tel:+61422746580',
  email: 'danscapeslandscapes@gmail.com',
  emailHref: 'mailto:danscapeslandscapes@gmail.com',
  location: 'Yattalunga NSW 2251, Australia',
  region: 'Central Coast, NSW',
  instagramUrl: 'https://www.instagram.com/danscapeslandscapes/',
  established: '2019',
  experienceStatement: '20+ years of experience',
  education: 'Studied at Ryde and Ultimo TAFE, Sydney',
} as const;

export const NAV_LINKS = [
  { label: 'Services', href: '#services' },
  { label: 'Our Work', href: '#portfolio' },
  { label: 'About Dan', href: '#about' },
  { label: 'Qualifications', href: '#qualifications' },
  { label: 'Contact', href: '#contact' },
] as const;

export const HERO_PHOTO: OptimizedPhoto = {
  id: 'hero',
  baseName: 'hero-garden',
  widths: [640, 1024, 1600],
  aspectWidth: 1600,
  aspectHeight: 900,
  alt: 'Natural sandstone retaining wall, stepping stone pathway, and layered Australian native garden overlooking coastal gum trees on the Central Coast NSW',
  caption: 'Central Coast landscaping and horticultural craft',
  sourceType: 'editorial',
};

export const INTRO_PHOTO: OptimizedPhoto = {
  id: 'intro',
  baseName: 'danscapes-flowering-border',
  widths: [640, 1200],
  aspectWidth: 1200,
  aspectHeight: 900,
  alt: 'Sunlit residential garden border with sculpted hedges, purple flowering shrubs, and native eucalyptus trees photographed by Danscapes Landscapes',
  caption: 'Layered horticultural planting and hedge care — Danscapes Landscapes',
  sourceType: 'genuine',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'landscaping',
    number: '01',
    title: 'Landscaping & Landscape Construction',
    shortTitle: 'Landscaping & Construction',
    summary:
      'Structural outdoor improvements built for lasting durability and natural integration with your property. From retaining walls and stepping-stone walkways to complete backyard reshaping, every element is planned with sound construction principles.',
    highlights: [
      'Landscaping work tailored to your block',
      'Landscape construction and structural improvements',
      'Retaining walls for sloped and terraced yards',
      'Stepping stones, pathways, and outdoor area upgrades',
    ],
    ctaLabel: 'Enquire about landscaping',
    featured: true,
    photo: {
      id: 'srv-landscaping',
      baseName: 'danscapes-stepping-stones',
      widths: [640, 1200],
      aspectWidth: 1200,
      aspectHeight: 900,
      alt: 'Hand-laid stepping stone pathway surrounded by natural river cobbles and sandstone boulders beside bushland',
      caption: 'Stepping stone pathway and natural rock work by Danscapes Landscapes',
      sourceType: 'genuine',
    },
  },
  {
    id: 'garden-maintenance',
    number: '02',
    title: 'Garden Maintenance & Gardening',
    shortTitle: 'Garden Maintenance',
    summary:
      'Consistent, thorough care that keeps lawns, hedges, and garden beds looking clean and healthy across every season without cutting corners.',
    highlights: [
      'General gardening and bed tidy-ups',
      'Lawn mowing and crisp edge work',
      'Ongoing scheduled garden maintenance',
      'Pruning, shaping, and hedge trimming',
    ],
    ctaLabel: 'Discuss garden maintenance',
    photo: {
      id: 'srv-maintenance',
      baseName: 'danscapes-hedging-lawn',
      widths: [640, 1200],
      aspectWidth: 1200,
      aspectHeight: 900,
      alt: 'Neatly trimmed multi-tier evergreen hedges and manicured residential lawn maintained by Danscapes Landscapes',
      caption: 'Hedge shaping and lawn presentation by Danscapes Landscapes',
      sourceType: 'genuine',
    },
  },
  {
    id: 'horticultural-services',
    number: '03',
    title: 'Horticultural Services',
    shortTitle: 'Horticultural Services',
    summary:
      'Practical plant and soil expertise grounded in formal TAFE horticultural training—selecting resilient species, improving garden health, and establishing thriving coastal beds.',
    highlights: [
      'Qualified horticultural care and garden planning',
      'Plant selection suited to local coastal conditions',
      'Soil health, mulching, and plant establishment',
      'Specialist garden advice and ongoing care',
    ],
    ctaLabel: 'Enquire about horticulture',
    photo: {
      id: 'srv-horticulture',
      baseName: 'danscapes-coastal-garden',
      widths: [640, 1200],
      aspectWidth: 1200,
      aspectHeight: 900,
      alt: 'Freshly mulched coastal residential garden with native plantings, clipped screening hedge, and healthy green lawn',
      caption: 'Coastal garden planting and mulching by Danscapes Landscapes',
      sourceType: 'genuine',
    },
  },
  {
    id: 'bush-regeneration',
    number: '04',
    title: 'Bush Regeneration & Weed Management',
    shortTitle: 'Bush Regeneration',
    summary:
      'Environmentally responsible regeneration and targeted weed management that protects native Central Coast vegetation and restores overgrown boundaries.',
    highlights: [
      'Native bush regeneration techniques',
      'Targeted weed removal and ongoing control',
      'Support for native understory recovery',
    ],
    ctaLabel: 'Discuss bush regeneration',
    photo: {
      id: 'srv-bush',
      baseName: 'service-bush-regen',
      widths: [640, 1024],
      aspectWidth: 1024,
      aspectHeight: 768,
      alt: 'Regenerated native Australian bushland understory with Lomandra grasses, ferns, and young eucalyptus trees',
      caption: 'Native understory restoration and weed management',
      sourceType: 'editorial',
    },
  },
  {
    id: 'property-cleaning',
    number: '05',
    title: 'Property Cleaning & Outdoor Upkeep',
    shortTitle: 'Property Upkeep',
    summary:
      'Practical exterior upkeep to leave paths, driveways, garden edges, and single-storey rooflines clean, safe, and presentable.',
    highlights: [
      'High-pressure washing for paths and hard surfaces',
      'Green waste and outdoor rubbish removal',
      'Single-storey gutter cleaning',
    ],
    ctaLabel: 'Ask about property upkeep',
    photo: {
      id: 'srv-upkeep',
      baseName: 'service-property-upkeep',
      widths: [640, 1024],
      aspectWidth: 1024,
      aspectHeight: 768,
      alt: 'Clean high-pressure washed sandstone driveway, clear single-storey roofline, and neatly edged coastal garden',
      caption: 'High-pressure washing, green waste removal, and single-storey gutter care',
      sourceType: 'editorial',
    },
  },
];

// Genuine project photographs from the existing Danscapes Landscapes website
// Presented honestly as a visual gallery without fabricated client names, suburbs, or budgets.
export const PORTFOLIO_PHOTOS: OptimizedPhoto[] = [
  {
    id: 'port-coastal-pavilion',
    baseName: 'danscapes-coastal-pavilion',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Contemporary coastal home surrounded by native grass tree, coastal foliage, and sunlit lawn — Danscapes Landscapes',
    caption: 'Native coastal planting and lawn framing a contemporary home',
    sourceType: 'genuine',
  },
  {
    id: 'port-stepping-stones',
    baseName: 'danscapes-stepping-stones',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Stepping stone pathway set amongst natural river cobbles and sandstone boulders — Danscapes Landscapes',
    caption: 'Stepping stone walkway with river cobble and sandstone edging',
    sourceType: 'genuine',
  },
  {
    id: 'port-pergola-terrace',
    baseName: 'danscapes-pergola-terrace',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Outdoor courtyard terrace with gridded paving stones, gravel inlays, and foliage-draped pergola — Danscapes Landscapes',
    caption: 'Paved courtyard terrace and established pergola greenery',
    sourceType: 'genuine',
  },
  {
    id: 'port-flowering-border',
    baseName: 'danscapes-flowering-border',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Layered garden bed featuring purple flowering shrubs, manicured hedges, and tall native gums — Danscapes Landscapes',
    caption: 'Flowering perennial and shrub border with sculpted hedging',
    sourceType: 'genuine',
  },
  {
    id: 'port-coastal-garden',
    baseName: 'danscapes-coastal-garden',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Front garden of a coastal weatherboard home with trimmed screening hedge, mulched beds, and lush lawn — Danscapes Landscapes',
    caption: 'Coastal front garden beds, screening hedge, and lawn care',
    sourceType: 'genuine',
  },
  {
    id: 'port-hedging-lawn',
    baseName: 'danscapes-hedging-lawn',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Multi-level dark evergreen hedges shaped neatly alongside a residential lawn — Danscapes Landscapes',
    caption: 'Precision multi-tier hedge trimming and lawn upkeep',
    sourceType: 'genuine',
  },
  {
    id: 'port-acreage-grounds',
    baseName: 'danscapes-acreage-grounds',
    widths: [640, 1200],
    aspectWidth: 1200,
    aspectHeight: 900,
    alt: 'Expansive acreage property with manicured lawns, curved garden beds, and surrounding native bushland — Danscapes Landscapes',
    caption: 'Broad-scale residential grounds and bushland-bordered lawns',
    sourceType: 'genuine',
  },
];

export const QUALIFICATIONS: QualificationItem[] = [
  {
    level: 'Diploma',
    title: 'Diploma of Conservation and Land Management',
    area: 'Land & Environmental Stewardship',
  },
  {
    level: 'Diploma',
    title: 'Diploma of Sustainability',
    area: 'Sustainable Landscapes',
  },
  {
    level: 'Certificate IV',
    title: 'Certificate IV in Landscape Horticulture',
    area: 'Horticultural Design & Plant Care',
  },
  {
    level: 'Certificate IV',
    title: 'Certificate IV in WH&S / Frontline Management',
    area: 'Workplace Safety & Site Management',
  },
  {
    level: 'Certificate III',
    title: 'Certificate III in Landscape Construction',
    area: 'Structural Landscaping',
  },
  {
    level: 'Certificate III',
    title: 'Certificate III in Horticulture',
    area: 'Plant Health & Cultivation',
  },
  {
    level: 'Certificate III',
    title: 'Certificate III in Bush Regeneration',
    area: 'Native Ecosystems & Weed Control',
  },
  {
    level: 'Certificate II',
    title: 'Certificate II in Administration',
    area: 'Business Operations',
  },
];

export const WHY_CHOOSE_STRENGTHS: StrengthItem[] = [
  {
    number: '01',
    title: 'Over 20 Years of Hands-On Experience',
    description:
      'Two decades working directly on gardens, landscapes, and natural bushland means practical judgement you can rely on—from tricky slopes to long-term plant health.',
  },
  {
    number: '02',
    title: 'Formally Qualified Horticultural Knowledge',
    description:
      'Backed by eight TAFE qualifications across horticulture, landscape construction, bush regeneration, conservation, and sustainability earned at Ryde and Ultimo TAFE.',
  },
  {
    number: '03',
    title: 'Both Construction & Living Garden Capability',
    description:
      'Many operators handle only basic mowing or only hardscaping. Danscapes bridges structural landscaping with living horticultural care under one dependable point of contact.',
  },
  {
    number: '04',
    title: 'Measured Attention to Detail',
    description:
      'Clean lines on hedges, well-prepared planting beds, tidy edges, and a spotless clean-up before leaving your property—treated with the care your home deserves.',
  },
  {
    number: '05',
    title: 'Personal Central Coast Service',
    description:
      'Based in Yattalunga NSW 2251 and established in 2019, you deal directly with Dan—clear communication, straightforward advice, and work shaped around your property.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    step: '01',
    title: 'Get in Touch',
    description:
      'Call Dan on 0422 746 580 or send an enquiry online with a quick overview of your property or garden.',
  },
  {
    step: '02',
    title: 'Discuss Your Requirements',
    description:
      'Talk through what you want to achieve—whether ongoing garden care, horticultural improvements, bush regeneration, or landscaping work.',
  },
  {
    step: '03',
    title: 'Request a Quote',
    description:
      'Review the scope of work together and arrange a clear, tailored quote suited to your outdoor space.',
  },
  {
    step: '04',
    title: 'Get Started',
    description:
      'Once scope and arrangements are agreed, Dan gets to work delivering tidy, careful results across your property.',
  },
];

// Verbatim verified client feedback published directly on the existing Danscapes Landscapes website
export const VERIFIED_FEEDBACK = {
  paragraphs: [
    'He transformed our uneven, uninviting empty backyard into a masterpiece considering our ideas and offering his vision in a gentle yet inspiring way.',
    'The end result was a sectioned, versatile backyard for our young family to create endless memories starting with stepping stones that lead you from our deck to a turfed trampoline area, then to a fire pit seating area and native garden (adding Kangaroo Paw plants to the existing Banksia and Grevillea).',
  ],
  attribution: 'Verified client feedback',
  sourceLabel: 'Published on Danscapes Landscapes',
} as const;

export const ENQUIRY_SERVICE_OPTIONS = [
  'Landscaping & Landscape Construction',
  'Garden Maintenance & Gardening',
  'Horticultural Services',
  'Bush Regeneration & Weed Management',
  'Property Cleaning & Outdoor Upkeep',
  'General / Multiple Services',
] as const;
