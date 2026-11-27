import type { GalleryItem } from '../utils/paintingUtils';

export interface SwatchPreset {
  id: string;
  name: string;
  code: string;
  hex: string;
  trimHex: string;
  note: string;
}

export interface SheenPreset {
  id: string;
  label: string;
  roughness: number;
  clearcoat: number;
  description: string;
}

export const SWATCH_PRESETS: SwatchPreset[] = [
  {
    id: 'deep-navy',
    name: 'Theory Navy',
    code: 'CT-01',
    hex: '#0B3D91',
    trimHex: '#F8FAFC',
    note: 'Signature architectural navy for dramatic studies and statement walls',
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Current',
    code: 'CT-02',
    hex: '#1D9BF0',
    trimHex: '#FFFFFF',
    note: 'Crisp coastal blue balanced for bright living rooms and sun-lit spaces',
  },
  {
    id: 'slate-stone',
    name: 'Architectural Slate',
    code: 'CT-03',
    hex: '#475569',
    trimHex: '#F8FAFC',
    note: 'Neutral gray-charcoal engineered to showcase natural hardwood floors',
  },
  {
    id: 'gallery-mist',
    name: 'Gallery Alabaster',
    code: 'CT-04',
    hex: '#E2E8F0',
    trimHex: '#FFFFFF',
    note: 'Luminous soft off-white that expands compact rooms with clean bounce light',
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Cobalt',
    code: 'CT-05',
    hex: '#172554',
    trimHex: '#F1F5F9',
    note: 'Velvety deep indigo tailored for high-contrast dining rooms and bedrooms',
  },
];

export const SHEEN_PRESETS: SheenPreset[] = [
  {
    id: 'matte',
    label: 'Matte',
    roughness: 0.92,
    clearcoat: 0.0,
    description: 'Zero-glare finish that conceals subtle drywall texture',
  },
  {
    id: 'eggshell',
    label: 'Eggshell',
    roughness: 0.65,
    clearcoat: 0.08,
    description: 'Soft velvety glow ideal for main living areas and bedrooms',
  },
  {
    id: 'satin',
    label: 'Satin',
    roughness: 0.42,
    clearcoat: 0.25,
    description: 'Scrubbable pearlescent sheen built for hallways and kitchens',
  },
  {
    id: 'semi-gloss',
    label: 'Semi-Gloss',
    roughness: 0.22,
    clearcoat: 0.55,
    description: 'Crisp light-reflecting enamel for doors, baseboards, and trim',
  },
];

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Full Interior Painting',
    summary:
      'Walls, ceilings, and accent surfaces transformed with razor-sharp cut lines, uniform coverage, and low-VOC coatings tailored to natural light.',
    deliverables: ['Drywall skim & hole patching', 'Two-coat uniform roller finish', 'Zero-splatter floor masking'],
  },
  {
    number: '02',
    title: 'Trim, Doors & Baseboards',
    summary:
      'Factory-smooth enamel finishes on interior doors, casings, crown molding, and baseboards for crisp contrast against freshly painted walls.',
    deliverables: ['Fine-grit sanding & caulking', 'Stain-blocking primer seal', 'Durable semi-gloss topcoat'],
  },
  {
    number: '03',
    title: 'Specialty Textures & Accent Walls',
    summary:
      'Bespoke faux plaster, limewash-inspired movement, and deep architectural accent walls that anchor living rooms, baths, and studios.',
    deliverables: ['Multi-layer trowel & brush depth', 'Custom tonal blending', 'Protective matte sealer'],
  },
  {
    number: '04',
    title: 'Surface Prep & Color Guidance',
    summary:
      'Every lasting paint job starts before the lid opens—thorough masking, dust control, and on-site swatch testing under your actual room lighting.',
    deliverables: ['Rosin paper & poly drop protection', 'Sheen & undertone pairing', 'Daily clean-site wrap-up'],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'slate-bedroom',
    title: 'Slate Gray Bedroom & Crisp Door Trim',
    category: 'interiors',
    categoryLabel: 'Interiors',
    imageSrc: '/assets/aistudio/vvvvvvvvvvvv_4e78803e.jpeg',
    alt: 'Freshly painted slate gray bedroom with crisp white six-panel doors, closet framing, and hardwood floor',
    description:
      'Deep neutral slate walls paired with bright semi-gloss white six-panel doors, closet casing, and clean baseboard edges.',
    finishSpec: 'Eggshell Wall · Semi-Gloss Trim',
  },
  {
    id: 'charcoal-plaster',
    title: 'Hand-Troweled Charcoal Accent Wall',
    category: 'finishes',
    categoryLabel: 'Specialty Finishes',
    imageSrc: '/assets/aistudio/pppppppppppppp_fcaa938f.jpeg',
    alt: 'Custom charcoal faux-plaster accent wall with layered matte tonal movement in a modern living space',
    description:
      'Multi-pass tonal charcoal feature wall crafted for organic depth and dramatic gallery contrast beneath recessed lighting.',
    finishSpec: 'Custom Faux Plaster · Matte Sealer',
  },
  {
    id: 'open-living',
    title: 'Open Living Space & Kitchen Pass-Through',
    category: 'interiors',
    categoryLabel: 'Interiors',
    imageSrc: '/assets/aistudio/w_f7b9becf.jpeg',
    alt: 'Open-plan living room and kitchen hallway freshly painted in soft architectural neutral with crisp white baseboards',
    description:
      'Seamless ceiling, hallway, and living area repaint balancing warm wood trim and clean architectural corners.',
    finishSpec: 'Flat Ceiling · Eggshell Walls',
  },
  {
    id: 'precision-prep',
    title: 'Precision Masking & Perimeter Cut-In',
    category: 'craft',
    categoryLabel: 'Prep & Craft',
    imageSrc: '/assets/aistudio/uuu_efcfa564.jpeg',
    alt: 'Painter carefully cutting in crisp white paint along a masked baseboard and window frame',
    description:
      'Floor-to-ceiling drop protection, blue painter-tape perimeter sealing, and steady freehand trim cut-in along windows.',
    finishSpec: 'Low-VOC Alabaster · Blue Tape Seal',
  },
  {
    id: 'bath-accent',
    title: 'Backlit Bath Stone & Satin Surround',
    category: 'finishes',
    categoryLabel: 'Specialty Finishes',
    imageSrc: '/assets/aistudio/www_497f3f35.jpeg',
    alt: 'Modern bathroom with textured dark slate wall, backlit circular mirror, and smooth moisture-resistant warm off-white walls',
    description:
      'Moisture-resistant satin coating carefully cut around dark textured slate tilework and illuminated mirror niches.',
    finishSpec: 'Bath Satin · Mildew-Resistant',
  },
  {
    id: 'ceiling-soffit',
    title: 'Ceiling Soffit & Crew Execution',
    category: 'craft',
    categoryLabel: 'Prep & Craft',
    imageSrc: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.16.37_76a61128.jpeg',
    alt: 'Color Theory Painting Co. crew working from ladders on a multi-level ceiling soffit and crisp wall corners',
    description:
      'Dedicated two-person crew finishing high ceiling soffits, recessed lighting reveals, and multi-plane drywall corners.',
    finishSpec: 'Multi-Plane Architectural Cut-In',
  },
];

export interface TestimonialItem {
  id: string;
  name: string;
  projectScope: string;
  rating: number;
  quote: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Rachel Morales',
    projectScope: 'Full 3-Bedroom Interior Repaint',
    rating: 5,
    quote:
      'Our hallway and bedrooms had scuffed builder-grade beige everywhere. Color Theory taped every baseboard, patched old anchor holes, and left razor-clean white trim against our new slate walls in three days.',
  },
  {
    id: 't2',
    name: 'David Kowalski',
    projectScope: 'Living Room Accent Wall & Ceilings',
    rating: 5,
    quote:
      'We wanted a textured charcoal feature wall without dark roller streaks. They tested samples under our evening lighting first, protected our dark wood floors completely, and delivered a gallery-grade finish.',
  },
  {
    id: 't3',
    name: 'Hannah Lindqvist',
    projectScope: 'Doors, Casings & Bathroom Refresh',
    rating: 5,
    quote:
      'Every door frame and bathroom niche was cut in with zero bleed onto the tile or hardware. Their crew arrived on schedule each morning, kept tools organized, and walked us through the final punch list.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Do you help with color and sheen selection before painting?',
    answer:
      'Yes. Light changes dramatically between morning and evening, so we guide you on undertones and recommend the ideal sheen—from glare-free matte for ceilings to scrubbable satin for hallways and crisp semi-gloss for doors and baseboards.',
  },
  {
    id: 'faq-2',
    question: 'How do you protect floors, furniture, and fixtures?',
    answer:
      'Before opening a single gallon, we cover hardwood and tile floors with heavy rosin paper or canvas drops, drape furniture in clean plastic sheeting, remove switch plates, and seal trim perimeters with low-tack painter’s tape.',
  },
  {
    id: 'faq-3',
    question: 'What kind of surface preparation is included in an estimate?',
    answer:
      'Every estimate includes nail-hole and minor drywall crack patching, sanding glossy trim for adhesion, caulking baseboard gaps, and spot-priming stains or patched repairs so the finished coats look uniform from every angle.',
  },
  {
    id: 'faq-4',
    question: 'How long does a typical interior painting project take?',
    answer:
      'Single rooms or accent feature walls are typically completed within one to two days. Full multi-room interior repaints including doors and trim generally take three to five days depending on drying times and prep scope.',
  },
  {
    id: 'faq-5',
    question: 'Are low-VOC or low-odor paints available?',
    answer:
      'Yes. We routinely work with premium low-VOC and zero-VOC architectural coatings so your home or workspace stays comfortable with minimal odor during and immediately after application.',
  },
  {
    id: 'faq-6',
    question: 'How do I request a free quote?',
    answer:
      'Fill out the contact form below to send your project details directly via WhatsApp or email, or message us anytime at +1 (561) 827-2483 with photos of your space for a prompt estimate.',
  },
];

export interface BeforeAfterPair {
  id: string;
  label: string;
  summary: string;
  beforeImage: string;
  beforeAlt: string;
  beforeTag: string;
  afterImage: string;
  afterAlt: string;
  afterTag: string;
}

export const BEFORE_AFTER_PAIRS: BeforeAfterPair[] = [
  {
    id: 'interior-prep-finish',
    label: 'Prep & Cut-In to Finished Living Room',
    summary:
      'Floor-to-baseboard masking, clean drywall cut lines, and uniform two-coat architectural coverage.',
    beforeImage: '/assets/aistudio/uuu_efcfa564.jpeg',
    beforeAlt: 'Room during surface preparation with blue tape along baseboards and floor protection',
    beforeTag: 'Before · Prep & Masking',
    afterImage: '/assets/aistudio/w_f7b9becf.jpeg',
    afterAlt: 'Completed open living space with freshly painted walls, crisp white trim, and clean dark hardwood floors',
    afterTag: 'After · Finished Coat',
  },
  {
    id: 'soffit-to-slate',
    label: 'Raw Drywall & Framing to Finished Slate Suite',
    summary:
      'Multi-plane drywall finishing, prime sealing, and crisp semi-gloss six-panel door and casing alignment.',
    beforeImage: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_16.16.37_76a61128.jpeg',
    beforeAlt: 'Interior space in progress with exposed framing and crew working on ladders along ceiling soffit',
    beforeTag: 'Before · Framing & Prep',
    afterImage: '/assets/aistudio/vvvvvvvvvvvv_4e78803e.jpeg',
    afterAlt: 'Finished slate gray bedroom with crisp white doors, closet trim, and gleaming hardwood floor',
    afterTag: 'After · Slate & Trim Finish',
  },
];

