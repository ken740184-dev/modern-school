import * as z from 'zod';

// --- SHARED SCHEMAS ---
export const buttonSchema = z.object({
  label: z.string().min(1, 'Label is required'),
  link: z.string().min(1, 'Link is required'),
  style: z.enum(['solid', 'outlined', 'ghost']).default('solid'),
});

// --- CONTENT BLOCKS ---

export const heroBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  titleAccentWords: z.array(z.string()).default([]),
  subtitle: z.string().optional(),
  backgroundType: z.enum(['image', 'gradient', 'solid', 'video']).default('image'),
  backgroundValue: z.string().min(1, 'Background value is required'),
  overlayOpacity: z.number().min(0).max(100).default(50),
  layout: z.enum(['centered', 'split-left', 'split-right']).default('centered'),
  buttons: z.array(buttonSchema).default([]),
  floatingCard: z.object({
    title: z.string(),
    body: z.string(),
    badges: z.array(z.string()).optional(),
  }).optional(),
  animation: z.enum(['none', 'fadeInUp', 'fadeInLeft', 'zoomIn']).default('fadeInUp'),
  minHeight: z.enum(['auto', '50vh', '75vh', '100vh']).default('75vh'),
});

export const headingBlockSchema = z.object({
  text: z.string().min(1, 'Text is required'),
  size: z.enum(['h1', 'h2', 'h3', 'h4']).default('h2'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
  color: z.string().optional(),
  fontWeight: z.enum(['normal', 'semibold', 'bold', 'extrabold']).default('bold'),
  eyebrowLabel: z.string().optional(),
  underlineAccent: z.boolean().default(false),
  spacing: z.enum(['tight', 'normal', 'loose']).default('normal'),
  animation: z.enum(['none', 'fadeIn', 'slideUp']).default('none'),
});

export const paragraphBlockSchema = z.object({
  content: z.string().default(''),
  // Typography
  fontFamily: z.enum(['default', 'serif', 'mono', 'display']).default('default'),
  fontSize: z.enum(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl']).default('base'),
  fontWeight: z.enum(['light', 'normal', 'medium', 'semibold', 'bold', 'extrabold']).default('normal'),
  lineHeight: z.enum(['tight', 'snug', 'normal', 'relaxed', 'loose']).default('relaxed'),
  letterSpacing: z.enum(['tighter', 'tight', 'normal', 'wide', 'wider', 'widest']).default('normal'),
  textTransform: z.enum(['none', 'uppercase', 'lowercase', 'capitalize']).default('none'),
  textDecoration: z.enum(['none', 'underline', 'line-through']).default('none'),
  color: z.string().optional(),
  alignment: z.enum(['left', 'center', 'right', 'justify']).default('left'),
  // Layout
  maxWidth: z.enum(['full', 'prose', 'narrow', 'wide']).default('prose'),
  columns: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  columnGap: z.enum(['sm', 'md', 'lg']).default('md'),
  columnDivider: z.boolean().default(false),
  // Spacing
  paddingTop: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  paddingBottom: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  paddingX: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  marginTop: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('none'),
  marginBottom: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('none'),
  // Background & Decoration
  background: z.string().optional(),
  backgroundPattern: z.enum(['none', 'dots', 'grid', 'diagonal-lines', 'noise']).default('none'),
  backgroundPatternOpacity: z.number().min(0).max(100).default(20),
  borderRadius: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('none'),
  border: z.boolean().default(false),
  borderColor: z.string().optional(),
  borderStyle: z.enum(['solid', 'dashed', 'dotted']).default('solid'),
  shadow: z.enum(['none', 'sm', 'md', 'lg']).default('none'),
  // Decorative Elements
  showTopAccentLine: z.boolean().default(false),
  showBottomAccentLine: z.boolean().default(false),
  accentLineColor: z.string().default('#3b82f6'),
  accentLineWidth: z.enum(['sm', 'md', 'full']).default('md'),
  showQuoteIcon: z.boolean().default(false),
  showDividerAbove: z.boolean().default(false),
  showDividerBelow: z.boolean().default(false),
  dividerStyle: z.enum(['solid', 'dashed', 'dotted', 'gradient']).default('solid'),
  eyebrowLabel: z.string().optional(),
  eyebrowColor: z.string().optional(),
  // Animation
  animation: z.enum(['none', 'fadeIn', 'slideUp', 'slideLeft', 'slideRight', 'zoomIn']).default('none'),
  animationDelay: z.enum(['0', '100', '200', '300', '500']).default('0'),
});

export const imageBlockSchema = z.object({
  src: z.string().url('A valid image URL is required'),
  alt: z.string().min(1, 'Alt text is required'),
  caption: z.string().optional(),
  width: z.enum(['full', 'large', 'medium', 'small']).default('large'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
  rounded: z.enum(['none', 'sm', 'md', 'lg', 'full']).default('md'),
  shadow: z.boolean().default(false),
  linkUrl: z.string().optional(),
  animation: z.enum(['none', 'fadeIn', 'zoomIn']).default('none'),
  aspectRatio: z.enum(['auto', '16:9', '4:3', '1:1', '3:2']).default('auto'),
});

export const videoBlockSchema = z.object({
  videoType: z.enum(['youtube', 'vimeo', 'direct']).default('youtube'),
  videoUrl: z.string().min(1, 'Video URL is required'),
  thumbnailUrl: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  aspectRatio: z.enum(['16:9', '4:3', '1:1']).default('16:9'),
  autoplay: z.boolean().default(false),
  showControls: z.boolean().default(true),
  width: z.enum(['full', 'large', 'medium']).default('large'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
  rounded: z.boolean().default(true),
  shadow: z.boolean().default(true),
});

export const quoteBlockSchema = z.object({
  quote: z.string().min(1, 'Quote is required'),
  authorName: z.string().min(1, 'Author name is required'),
  authorRole: z.string().optional(),
  authorAvatar: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  style: z.enum(['simple', 'card', 'large-quote', 'with-avatar']).default('card'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
  background: z.string().optional(),
  accentColor: z.string().optional(),
  animation: z.enum(['none', 'fadeIn']).default('none'),
});

export const faqBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  style: z.enum(['accordion', 'grid']).default('accordion'),
  items: z.array(z.object({
    question: z.string().default(""),
    answer: z.string().default(""),
  })).default([]),
  allowMultipleOpen: z.boolean().default(false),
  defaultOpenIndex: z.number().default(-1),
  animation: z.enum(['none', 'fadeIn']).default('none'),
});

export const timelineBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  layout: z.enum(['vertical-center', 'vertical-left']).default('vertical-center'),
  items: z.array(z.object({
    year: z.string().default(""),
    title: z.string().default(""),
    description: z.string().default(""),
    icon: z.string().optional(),
    color: z.string().optional(),
  })).default([]),
  animation: z.enum(['none', 'fadeInUp', 'staggered']).default('staggered'),
});

export const cardsGridBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  viewAllLabel: z.string().optional(),
  viewAllLink: z.string().optional(),
  columns: z.number().min(2).max(4).default(3),
  cardStyle: z.enum(['image-top', 'icon-top', 'horizontal', 'overlay']).default('image-top'),
  items: z.array(z.object({
    imageUrl: z.string().optional(),
    icon: z.string().optional(),
    badgeLabel: z.string().optional(),
    title: z.string().default(""),
    description: z.string().default(""),
    tags: z.array(z.string()).optional(),
    linkLabel: z.string().optional(),
    linkUrl: z.string().optional(),
  })).default([]),
  hoverEffect: z.enum(['none', 'lift', 'glow', 'border']).default('lift'),
  animation: z.enum(['none', 'staggered', 'fadeIn']).default('staggered'),
});

export const GlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  layout: z.enum(['masonry', 'grid', 'carousel']).default('grid'),
  columns: z.number().min(2).max(4).default(3),
  showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]),
  showSearch: z.boolean().default(false),
  items: z.array(z.object({
    imageUrl: z.string().default(""),
    category: z.string().default(""),
    title: z.string().default(""),
    caption: z.string().optional(),
  })).default([]),
  lightbox: z.boolean().default(true),
  animation: z.enum(['none', 'fadeIn']).default('none'),
});

export const tableBlockSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  headers: z.array(z.string()).default([]),
  rows: z.array(z.array(z.string())).default([]),
  striped: z.boolean().default(true),
  bordered: z.boolean().default(false),
  hoverable: z.boolean().default(true),
  responsive: z.boolean().default(true),
  alignment: z.array(z.enum(['left', 'center', 'right'])).optional(),
  caption: z.string().optional(),
});

export const statsCounterBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  background: z.enum(['light', 'dark', 'accent']).default('light'),
  columns: z.number().min(2).max(4).default(4),
  items: z.array(z.object({
    number: z.string().default(""),
    suffix: z.string().optional(),
    label: z.string().default(""),
    icon: z.string().optional(),
    color: z.string().optional(),
  })).default([]),
  countUpAnimation: z.boolean().default(true),
  animation: z.enum(['none', 'fadeIn', 'staggered']).default('staggered'),
});

// --- LAYOUT BLOCKS ---

export const containerBlockSchema = z.object({
  maxWidth: z.enum(['sm', 'md', 'lg', 'xl', 'full']).default('xl'),
  padding: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  background: z.string().optional(),
  borderRadius: z.enum(['none', 'sm', 'md', 'lg']).default('none'),
  shadow: z.enum(['none', 'sm', 'md', 'lg']).default('none'),
  childBlocks: z.array(z.any()).default([]),
});

export const gridBlockSchema = z.object({
  columns: z.number().min(1).max(6).default(3),
  gap: z.enum(['none', 'sm', 'md', 'lg']).default('md'),
  alignItems: z.enum(['start', 'center', 'end', 'stretch']).default('stretch'),
  justifyItems: z.enum(['start', 'center', 'end', 'stretch']).default('stretch'),
  background: z.string().optional(),
  padding: z.enum(['none', 'sm', 'md', 'lg']).default('none'),
  childBlocks: z.array(z.any()).default([]),
  responsiveBreakpoint: z.enum(['sm', 'md', 'lg']).default('md'),
});

export const columnsBlockSchema = z.object({
  leftWidth: z.enum(['1/4', '1/3', '1/2', '2/3', '3/4']).default('1/2'),
  gap: z.enum(['sm', 'md', 'lg']).default('md'),
  stackOnMobile: z.boolean().default(true),
  reverseOnMobile: z.boolean().default(false),
  background: z.string().optional(),
  padding: z.enum(['none', 'sm', 'md', 'lg']).default('none'),
  leftBlocks: z.array(z.any()).default([]),
  rightBlocks: z.array(z.any()).default([]),
});

export const tabsBlockSchema = z.object({
  tabStyle: z.enum(['underline', 'pill', 'boxed']).default('underline'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
  tabs: z.array(z.object({
    label: z.string().default(""),
    icon: z.string().optional(),
    childBlocks: z.array(z.any()).default([]),
  })).default([]),
});

export const accordionLayoutBlockSchema = z.object({
  style: z.enum(['bordered', 'minimal', 'filled']).default('bordered'),
  allowMultipleOpen: z.boolean().default(false),
  items: z.array(z.object({
    title: z.string().default(""),
    icon: z.string().optional(),
    defaultOpen: z.boolean().default(false),
    childBlocks: z.array(z.any()).default([]),
  })).default([]),
});

export const carouselBlockSchema = z.object({
  autoplay: z.boolean().default(false),
  autoplayDelay: z.number().default(3000),
  showDots: z.boolean().default(true),
  showArrows: z.boolean().default(true),
  loop: z.boolean().default(true),
  slidesVisible: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  gap: z.enum(['sm', 'md', 'lg']).default('md'),
  slides: z.array(z.object({
    childBlocks: z.array(z.any()).default([]),
  })).default([]),
});

export const sectionWrapperBlockSchema = z.object({
  background: z.enum(['white', 'light', 'dark', 'navy', 'accent', 'image', 'gradient']).default('white'),
  backgroundValue: z.string().optional(),
  overlayOpacity: z.number().min(0).max(100).default(0),
  paddingTop: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  paddingBottom: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('md'),
  fullWidth: z.boolean().default(false),
  childBlocks: z.array(z.any()).default([]),
});

export const announcementsBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  limit: z.number().min(1).max(10).default(3),
  announcements: z.array(z.object({
    title: z.string().default(""),
    date: z.string().default(""),
    description: z.string().default(""),
    id: z.string().optional(),
  })).default([]),
});

export const statsExpandedBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  items: z.array(z.object({
    number: z.string().default(""),
    label: z.string().default(""),
    iconName: z.string().default('Zap'),
  })).default([]),
});

export const ctaBannerBlockSchema = z.object({
  heading: z.string().min(1, 'Heading is required'),
  subtext: z.string().optional(),
  btns: z.array(z.object({
    label: z.string().default(""),
    link: z.string().default(""),
    variant: z.enum(['primary', 'secondary', 'outline']).default('primary'),
  })).default([]),
  bgType: z.enum(['solid', 'gradient', 'image']).default('solid'),
  bgValue: z.string().optional(),
});

export const teamShowcaseBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  items: z.array(z.object({
    name: z.string().default(""),
    designation: z.string().default(""),
    photoUrl: z.string().default(""),
    bio: z.string().optional(),
    email: z.string().optional(),
    department: z.string().optional(),
    expertise: z.array(z.string()).default([]),
    socials: z.array(z.object({
      platform: z.enum(['facebook', 'twitter', 'linkedin', 'github', 'instagram']),
      url: z.string(),
    })).default([]),
  })).default([]),
});

export const videoEmbedBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  videoUrl: z.string().min(1, 'Video URL is required'),
  thumbnailUrl: z.string().min(1, 'Thumbnail URL is required'),
  caption: z.string().optional(),
});

export const mapLocationBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  address: z.string().min(1, 'Address is required'),
  embedUrl: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  hours: z.string().optional(),
});

export const splitLayoutBlockSchema = z.object({
  split: z.enum(['50/50', '40/60', '60/40', '33/67', '67/33']).default('50/50'),
  gap: z.enum(['sm', 'md', 'lg', 'xl']).default('md'),
  verticalAlign: z.enum(['top', 'center', 'bottom']).default('center'),
  stackOnMobile: z.boolean().default(true),
  reverseOnMobile: z.boolean().default(false),
  divider: z.boolean().default(false),
  background: z.string().optional(),
  padding: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('none'),
  leftBlocks: z.array(z.any()).default([]),
  rightBlocks: z.array(z.any()).default([]),
});

export const imageLayoutBlockSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
  layout: z.enum(['mosaic', 'bento', 'overlap', 'stack']),
  items: z.array(z.object({
    imageUrl: z.string().default(""),
    title: z.string().optional(),
    description: z.string().optional(),
  })).min(1),
});

export const masonryGlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  columns: z.number().min(2).max(4).default(3),
  showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]),
  showSearch: z.boolean().default(false),
  lightbox: z.boolean().default(true),
  mediaType: z.enum(['images', 'videos', 'mixed']).default('images'),
  items: z.array(z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  })).default([]),
});

export const featuredGlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  featuredItem: z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  }),
  gridItems: z.array(z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  })).default([]),
  gridColumns: z.number().min(2).max(3).default(2),
  showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]),
  lightbox: z.boolean().default(true),
  mediaType: z.enum(['images', 'videos', 'mixed']).default('images'),
});

export const equalGridGlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  columns: z.number().min(2).max(4).default(3),
  aspectRatio: z.enum(['1:1', '4:3', '16:9', '3:2']).default('1:1'),
  gap: z.enum(['none', 'sm', 'md', 'lg']).default('md'),
  showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]),
  showSearch: z.boolean().default(false),
  lightbox: z.boolean().default(true),
  showCaptions: z.boolean().default(false),
  hoverStyle: z.enum(['overlay', 'lift', 'zoom', 'border-glow']).default('overlay'),
  mediaType: z.enum(['images', 'videos', 'mixed']).default('images'),
  items: z.array(z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  })).default([]),
});

export const horizontalScrollGlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  itemWidth: z.enum(['sm', 'md', 'lg']).default('md'),
  itemHeight: z.enum(['sm', 'md', 'lg']).default('md'),
  autoScroll: z.boolean().default(false),
  autoScrollSpeed: z.enum(['slow', 'medium', 'fast']).default('medium'),
  showArrows: z.boolean().default(true),
  lightbox: z.boolean().default(true),
  mediaType: z.enum(['images', 'videos', 'mixed']).default('images'),
  items: z.array(z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  })).default([]),
});

export const fullscreenSlideshowBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  height: z.enum(['50vh', '75vh', '100vh']).default('75vh'),
  autoplay: z.boolean().default(true),
  autoplayDelay: z.number().default(5000),
  transition: z.enum(['fade', 'slide', 'zoom']).default('fade'),
  showDots: z.boolean().default(true),
  showArrows: z.boolean().default(true),
  showThumbnails: z.boolean().default(false),
  lightbox: z.boolean().default(true),
  mediaType: z.enum(['images', 'videos', 'mixed']).default('images'),
  items: z.array(z.object({
    mediaUrl: z.string().default(""),
    mediaType: z.enum(['image', 'video']).default('image'),
    thumbnailUrl: z.string().optional(),
    overlayTitle: z.string().optional(),
    overlaySubtitle: z.string().optional(),
    overlayButton: z.object({
      label: z.string(),
      link: z.string(),
    }).optional(),
  })).default([]),
});

export const videoGlimpsesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  columns: z.number().min(2).max(3).default(3),
  videoSource: z.enum(['youtube', 'vimeo', 'direct', 'mixed']).default('mixed'),
  showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]),
  showSearch: z.boolean().default(false),
  items: z.array(z.object({
    videoUrl: z.string().default(""),
    thumbnailUrl: z.string().optional(),
    category: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    duration: z.string().optional(),
  })).default([]),
});

// ── CUSTOM HTML BLOCK ─────────────────────────────────────────────────────────

export const customHtmlBlockSchema = z.object({
  title: z.string().default('Custom HTML Block'),
  htmlContent: z.string().default(''),
  sandboxed: z.boolean().default(false),
  iframeHeight: z.number().default(400),
  executeScripts: z.boolean().default(false),
  wrapInContainer: z.boolean().default(true),
  padding: z.enum(['none', 'sm', 'md', 'lg']).default('md'),
  background: z.string().optional(),
});

// ── DATA BLOCK SCHEMAS ────────────────────────────────────────────────────────

const formFieldSchema = z.object({
  label: z.string().default(""),
  type: z.enum(['text', 'email', 'phone', 'textarea', 'select', 'checkbox']).default('text'),
  placeholder: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).default([]),
});

export const noticesFeedBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  viewAllLabel: z.string().default('View All'),
  viewAllLink: z.string().optional(),
  columns: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(2),
  maxItems: z.number().default(9),
  filterByType: z.array(z.string()).default([]),
  showSearch: z.boolean().default(true),
  showFilters: z.boolean().default(true),
  cardStyle: z.enum(['minimal', 'bordered', 'pinned-highlight']).default('bordered'),
  sortBy: z.enum(['date-desc', 'date-asc', 'pinned-first']).default('pinned-first'),
});

export const blogPostsBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  viewAllLabel: z.string().default('View All'),
  viewAllLink: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3)]).default(3),
  maxItems: z.number().default(9),
  filterByCategory: z.array(z.string()).default([]),
  showSearch: z.boolean().default(true),
  showFilters: z.boolean().default(true),
  cardStyle: z.enum(['image-top', 'horizontal', 'minimal']).default('image-top'),
  sortBy: z.enum(['date-desc', 'date-asc', 'featured-first']).default('date-desc'),
});

export const facultyListBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  filterByDepartment: z.array(z.string()).default([]),
  showSearch: z.boolean().default(true),
  cardStyle: z.enum(['photo-card', 'horizontal', 'minimal-list']).default('photo-card'),
  showSocialLinks: z.boolean().default(true),
  showBio: z.boolean().default(true),
  animation: z.enum(['none', 'staggered']).default('staggered'),
});

export const studentAchievementsBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  filterByCategory: z.array(z.string()).default([]),
  maxItems: z.number().default(12),
  cardStyle: z.enum(['trophy-card', 'timeline', 'minimal']).default('trophy-card'),
  animation: z.enum(['none', 'staggered']).default('staggered'),
});

export const eventsDynamicBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  showFilters: z.boolean().default(true),
  filterOptions: z.array(z.string()).default([]),
  maxItems: z.number().default(6),
  showPastEvents: z.boolean().default(false),
  cardStyle: z.enum(['detailed', 'compact', 'calendar-card']).default('detailed'),
  sortBy: z.enum(['date-asc', 'date-desc']).default('date-asc'),
});

export const coursesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  columns: z.union([z.literal(2), z.literal(3)]).default(3),
  filterByDepartment: z.array(z.string()).default([]),
  showSearch: z.boolean().default(true),
  cardStyle: z.enum(['image-card', 'minimal', 'detailed']).default('image-card'),
  maxItems: z.number().default(9),
  viewAllLabel: z.string().default('View All'),
  viewAllLink: z.string().optional(),
});

export const userProfilesBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  role: z.enum(['student', 'teacher', 'admin', 'all']).default('all'),
  columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(3),
  cardStyle: z.enum(['photo-card', 'minimal']).default('photo-card'),
  showContact: z.boolean().default(false),
  requireAuth: z.boolean().default(false),
});

// ── FORM BLOCK SCHEMAS ────────────────────────────────────────────────────────

export const contactFormBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().default('Contact Us'),
  subtitle: z.string().optional(),
  fields: z.array(formFieldSchema).default([]),
  submitLabel: z.string().default('Send Message'),
  successMessage: z.string().default('Thank you! We will get back to you soon.'),
  errorMessage: z.string().default('Something went wrong. Please try again.'),
  sendToEmail: z.string().optional(),
  saveToFirebase: z.boolean().default(true),
  layout: z.enum(['single-column', 'two-column']).default('single-column'),
  style: z.enum(['bordered', 'underline-only', 'filled']).default('bordered'),
});

const admissionFieldSchema = z.object({
  label: z.string().default(""),
  type: z.enum(['text', 'email', 'phone', 'textarea', 'select', 'date', 'number']).default('text'),
  placeholder: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).default([]),
});

export const admissionFormBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().default('Admission Application'),
  subtitle: z.string().optional(),
  sections: z.array(z.object({
    sectionTitle: z.string().default(""),
    fields: z.array(admissionFieldSchema).default([]),
  })).default([]),
  submitLabel: z.string().default('Submit Application'),
  successMessage: z.string().optional(),
  sendToEmail: z.string().optional(),
  saveToFirebase: z.boolean().default(true),
  fileUploadFields: z.array(z.string()).default([]),
  termsText: z.string().optional(),
});

export const feedbackFormBlockSchema = z.object({
  eyebrowLabel: z.string().optional(),
  title: z.string().default('Share Your Feedback'),
  subtitle: z.string().optional(),
  targetType: z.enum(['general', 'event', 'faculty', 'course']).default('general'),
  targetId: z.string().optional(),
  showRating: z.boolean().default(true),
  ratingLabel: z.string().default('Rate your experience'),
  fields: z.array(formFieldSchema).default([]),
  submitLabel: z.string().default('Submit Feedback'),
  successMessage: z.string().optional(),
  saveToFirebase: z.boolean().default(true),
  anonymous: z.boolean().default(false),
});

export const searchBarBlockSchema = z.object({
  placeholder: z.string().default('Search...'),
  searchTarget: z.enum(['notices', 'posts', 'events', 'courses', 'faculty', 'all']).default('all'),
  style: z.enum(['minimal', 'bordered', 'hero']).default('bordered'),
  showResults: z.boolean().default(true),
  redirectTo: z.string().optional(),
  width: z.enum(['full', 'large', 'medium']).default('large'),
  alignment: z.enum(['left', 'center', 'right']).default('center'),
});

export const loginFormBlockSchema = z.object({
  title: z.string().default('Welcome Back'),
  subtitle: z.string().default('Sign in to your account'),
  style: z.enum(['card', 'split', 'minimal']).default('card'),
  allowedRoles: z.array(z.string()).default(['all']),
  showRegisterLink: z.boolean().default(true),
  registerLinkUrl: z.string().default('/register'),
  showForgotPassword: z.boolean().default(true),
  redirectAfterLogin: z.string().default('/'),
  inputStyle: z.enum(['bordered', 'underline']).default('bordered'),
  submitLabel: z.string().default('Sign In'),
});

const signupExtraFieldSchema = z.object({
  label: z.string().default(""),
  type: z.enum(['text', 'email', 'phone', 'select', 'textarea']).default('text'),
  placeholder: z.string().optional(),
  required: z.boolean().default(false),
  options: z.array(z.string()).default([]),
});

export const signupFormBlockSchema = z.object({
  title: z.string().default('Create Account'),
  subtitle: z.string().default('Join us today'),
  style: z.enum(['card', 'split', 'minimal']).default('card'),
  role: z.string().default('user'),
  fields: z.array(signupExtraFieldSchema).default([]),
  requireEmailVerification: z.boolean().default(false),
  sendWelcomeEmail: z.boolean().default(false),
  redirectAfterRegister: z.string().default('/'),
  termsText: z.string().optional(),
  inputStyle: z.enum(['bordered', 'underline']).default('bordered'),
  submitLabel: z.string().default('Create Account'),
});




// -------------------------------------------------------------------
// BATCH 3 SCHEMAS
// -------------------------------------------------------------------

export const imageGalleryBlockSchema = z.object({
  eyebrowLabel: z.string().optional(), title: z.string().optional(), subtitle: z.string().optional(),
  layout: z.enum(['masonry','grid','justified','carousel']).default('grid'),
  columns: z.number().default(3), showFilters: z.boolean().default(false),
  filterOptions: z.array(z.string()).default([]), showSearch: z.boolean().default(false),
  lightbox: z.boolean().default(true), showCaptions: z.boolean().default(false),
  hoverEffect: z.enum(['none','zoom','overlay','blur']).default('overlay'),
  animation: z.enum(['none','staggered','fadeIn']).default('staggered'),
  items: z.array(z.object({ imageUrl: z.string().default(''), category: z.string().default(''), title: z.string().default(''), caption: z.string().default(''), linkUrl: z.string().optional() })).default([]),
});
export const videoPlayerBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  videoType: z.enum(['youtube','vimeo','direct','hls']).default('youtube'),
  videoUrl: z.string().default(''), posterImage: z.string().optional(),
  autoplay: z.boolean().default(false), muted: z.boolean().default(false), loop: z.boolean().default(false),
  showControls: z.boolean().default(true), allowFullscreen: z.boolean().default(true),
  aspectRatio: z.enum(['16:9','4:3','1:1','21:9']).default('16:9'),
  width: z.enum(['full','large','medium']).default('large'),
  alignment: z.enum(['left','center','right']).default('center'),
  rounded: z.boolean().default(false), shadow: z.boolean().default(false),
  caption: z.string().optional(),
  playlist: z.array(z.object({ title: z.string().default(''), videoUrl: z.string().default(''), posterImage: z.string().default('') })).default([]),
});
export const audioPlayerBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  style: z.enum(['minimal','card','waveform']).default('card'),
  autoplay: z.boolean().default(false), showPlaylist: z.boolean().default(true),
  accentColor: z.string().default('#3b82f6'),
  tracks: z.array(z.object({ title: z.string().default(''), artist: z.string().default(''), audioUrl: z.string().default(''), coverImage: z.string().default(''), duration: z.string().default('') })).default([]),
});
export const pdfViewerBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  pdfUrl: z.string().default(''), height: z.enum(['sm','md','lg','full']).default('md'),
  showDownloadButton: z.boolean().default(true), downloadLabel: z.string().default('Download PDF'),
  showToolbar: z.boolean().default(true), defaultZoom: z.enum(['fit','100%','150%']).default('fit'),
  style: z.enum(['embedded','card']).default('card'), requireAuth: z.boolean().default(false),
});
export const fileDownloadBlockSchema = z.object({
  eyebrowLabel: z.string().optional(), title: z.string().optional(), subtitle: z.string().optional(),
  style: z.enum(['list','cards','table']).default('list'),
  showFileSize: z.boolean().default(true), showFileType: z.boolean().default(true),
  showDate: z.boolean().default(true), requireAuth: z.boolean().default(false),
  items: z.array(z.object({ fileName: z.string().default(''), description: z.string().default(''), fileUrl: z.string().default(''), fileType: z.enum(['PDF','DOC','XLS','ZIP','IMG','Other']).default('PDF'), fileSize: z.string().default(''), uploadedDate: z.string().default(''), category: z.string().default(''), isNew: z.boolean().default(false) })).default([]),
});
export const embeddedMapBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  embedUrl: z.string().default(''), height: z.enum(['sm','md','lg']).default('md'),
  rounded: z.boolean().default(true), shadow: z.boolean().default(true),
  showContactPanel: z.boolean().default(false),
  contactPanelPosition: z.enum(['left','right','below']).default('right'),
  style: z.enum(['full-width','card','split']).default('card'),
  contactInfo: z.object({ address: z.string().default(''), phone: z.string().default(''), email: z.string().default(''), officeHours: z.string().default(''), directionsLink: z.string().default('') }).default({}),
});
export const pollsBlockSchema = z.object({
  question: z.string().default(''), allowMultiple: z.boolean().default(false),
  showResults: z.enum(['always','after-vote','never']).default('after-vote'),
  resultsStyle: z.enum(['bar','donut','percentage']).default('bar'),
  expiresAt: z.string().optional(), requireAuth: z.boolean().default(false),
  showVoteCount: z.boolean().default(true), style: z.enum(['card','minimal','inline']).default('card'),
  options: z.array(z.object({ label: z.string().default(''), color: z.string().optional() })).default([]),
});
export const quizBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  showExplanations: z.boolean().default(true), showScore: z.boolean().default(true),
  passingScore: z.number().default(60), timeLimit: z.number().default(0),
  randomizeQuestions: z.boolean().default(false), randomizeOptions: z.boolean().default(false),
  style: z.enum(['card','minimal']).default('card'),
  resultMessages: z.object({ pass: z.string().default('Congratulations! You passed!'), fail: z.string().default('Keep practicing and try again!') }).default({}),
  questions: z.array(z.object({ question: z.string().default(''), type: z.enum(['single','multiple','true-false']).default('single'), options: z.array(z.string()).default([]), correctAnswer: z.array(z.string()).default([]), explanation: z.string().default('') })).default([]),
});
export const calculatorBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  calculatorType: z.enum(['basic','percentage','fee','cgpa','emi','custom']).default('basic'),
  resultLabel: z.string().default('Result'), resultPrefix: z.string().default(''), resultSuffix: z.string().default(''),
  customFormula: z.string().default(''), style: z.enum(['card','minimal','inline']).default('card'),
  customFields: z.array(z.object({ label: z.string().default(''), type: z.enum(['number','select','range']).default('number'), min: z.number().optional(), max: z.number().optional(), options: z.array(z.string()).default([]) })).default([]),
});
export const calendarBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  dataSource: z.enum(['static','firebase']).default('static'),
  firebaseCollection: z.string().default('events'),
  defaultView: z.enum(['month','week','agenda']).default('month'),
  showMiniCalendar: z.boolean().default(false), allowEventClick: z.boolean().default(true),
  eventClickAction: z.enum(['modal','link','none']).default('modal'),
  style: z.enum(['full','mini','agenda-only']).default('full'),
  staticEvents: z.array(z.object({ title: z.string().default(''), date: z.string().default(''), color: z.string().default('#3b82f6'), description: z.string().default('') })).default([]),
});
export const timetableBlockSchema = z.object({
  title: z.string().optional(), subtitle: z.string().optional(),
  days: z.array(z.string()).default(['Mon','Tue','Wed','Thu','Fri']),
  showFreeLabel: z.boolean().default(true), style: z.enum(['grid','card','compact']).default('grid'),
  highlightToday: z.boolean().default(true), highlightCurrentPeriod: z.boolean().default(true),
  periods: z.array(z.object({ label: z.string().default(''), startTime: z.string().default(''), endTime: z.string().default('') })).default([]),
  cells: z.array(z.array(z.object({ subject: z.string().default(''), teacher: z.string().default(''), room: z.string().default(''), color: z.string().default('') }))).default([]),
});
export const searchSystemBlockSchema = z.object({
  placeholder: z.string().default('Search...'), style: z.enum(['hero','bar','minimal']).default('bar'),
  showFilters: z.boolean().default(false), showSuggestions: z.boolean().default(true),
  resultsLayout: z.enum(['list','cards','grouped']).default('list'),
  maxResults: z.number().default(10), highlightMatches: z.boolean().default(true),
  width: z.enum(['full','large','medium']).default('full'),
  alignment: z.enum(['left','center','right']).default('center'),
  searchTargets: z.array(z.string()).default(['notices','events','courses','faculty']),
});
export const loginBlockSchema = z.object({
  title: z.string().default('Sign In'), subtitle: z.string().optional(),
  style: z.enum(['card','split','minimal','full-page']).default('card'),
  loginMethods: z.array(z.string()).default(['email-password']),
  allowedRoles: z.array(z.string()).default([]),
  showRegisterLink: z.boolean().default(true), registerLinkUrl: z.string().default('/register'),
  showForgotPassword: z.boolean().default(true), redirectAfterLogin: z.string().default('/'),
  inputStyle: z.enum(['bordered','underline']).default('bordered'),
  submitLabel: z.string().default('Sign In'), googleButtonLabel: z.string().default('Continue with Google'),
  splitPanelContent: z.object({ heading: z.string().default(''), description: z.string().default(''), backgroundImage: z.string().default(''), backgroundOverlay: z.number().default(50) }).default({}),
});
export const registerBlockSchema = z.object({
  title: z.string().default('Create Account'), subtitle: z.string().optional(),
  style: z.enum(['card','split','minimal']).default('card'),
  defaultRole: z.string().default('user'),
  loginMethods: z.array(z.string()).default(['email-password']),
  requireEmailVerification: z.boolean().default(false), sendWelcomeEmail: z.boolean().default(false),
  redirectAfterRegister: z.string().default('/'), termsText: z.string().optional(), termsLink: z.string().optional(),
  inputStyle: z.enum(['bordered','underline']).default('bordered'), submitLabel: z.string().default('Create Account'),
  extraFields: z.array(z.object({ label: z.string().default(''), type: z.string().default('text'), required: z.boolean().default(false) })).default([]),
});
export const forgotPasswordBlockSchema = z.object({
  title: z.string().default('Reset Password'), subtitle: z.string().optional(),
  successMessage: z.string().default('Check your email for a reset link.'),
  style: z.enum(['card','minimal']).default('card'), redirectAfterReset: z.string().default('/login'),
  inputStyle: z.enum(['bordered','underline']).default('bordered'),
  submitLabel: z.string().default('Send Reset Link'),
  backToLoginLabel: z.string().default('Back to Login'), backToLoginUrl: z.string().default('/login'),
});
export const otpVerificationBlockSchema = z.object({
  title: z.string().default('Verify OTP'), subtitle: z.string().optional(),
  otpType: z.enum(['email','sms']).default('email'), otpLength: z.number().default(6),
  resendDelay: z.number().default(60), successMessage: z.string().default('Verified successfully!'),
  redirectAfterVerify: z.string().default('/'),
  style: z.enum(['card','minimal']).default('card'),
  inputStyle: z.enum(['bordered','underline','box']).default('box'),
});
export const profileManagementBlockSchema = z.object({
  title: z.string().default('My Profile'),
  sections: z.array(z.string()).default(['personal-info','change-password','profile-photo']),
  allowPhotoUpload: z.boolean().default(true), photoStoragePath: z.string().default('avatars/'),
  showActivityLog: z.boolean().default(false),
  style: z.enum(['tabs','accordion','single-page']).default('tabs'),
  requireAuth: z.boolean().default(true),
});

export const blockSchemas: Record<string, z.ZodObject<any>> = {
  hero: heroBlockSchema,
  heading: headingBlockSchema,
  paragraph: paragraphBlockSchema,
  text: paragraphBlockSchema,
  image: imageBlockSchema,
  video: videoBlockSchema,
  quote: quoteBlockSchema,
  faq: faqBlockSchema,
  timeline: timelineBlockSchema,
  cards: cardsGridBlockSchema,
  Glimpses: GlimpsesBlockSchema,
  table: tableBlockSchema,
  stats: statsCounterBlockSchema,
  container: containerBlockSchema,
  grid: gridBlockSchema,
  columns: columnsBlockSchema,
  tabs: tabsBlockSchema,
  accordion: accordionLayoutBlockSchema,
  carousel: carouselBlockSchema,
  section: sectionWrapperBlockSchema,
  split: splitLayoutBlockSchema,
  announcements: announcementsBlockSchema,
  'stats-expanded': statsExpandedBlockSchema,
  'cta-banner': ctaBannerBlockSchema,
  'team-showcase': teamShowcaseBlockSchema,
  'video-embed': videoEmbedBlockSchema,
  'map-location': mapLocationBlockSchema,
  'image-layout': imageLayoutBlockSchema,
  'masonry-Glimpses': masonryGlimpsesBlockSchema,
  'featured-Glimpses': featuredGlimpsesBlockSchema,
  'equal-grid-Glimpses': equalGridGlimpsesBlockSchema,
  'horizontal-scroll-Glimpses': horizontalScrollGlimpsesBlockSchema,
  'fullscreen-slideshow': fullscreenSlideshowBlockSchema,
  'video-Glimpses': videoGlimpsesBlockSchema,
  // Data blocks
  'notices-feed':         noticesFeedBlockSchema,
  'blog-posts':           blogPostsBlockSchema,
  'blog':                 blogPostsBlockSchema,
  'faculty-list':         facultyListBlockSchema,
  'student-achievements': studentAchievementsBlockSchema,
  'achievements':         studentAchievementsBlockSchema,
  'events-dynamic':       eventsDynamicBlockSchema,
  'courses':              coursesBlockSchema,
  'courses-block':        coursesBlockSchema,
  'user-profiles':        userProfilesBlockSchema,
  // Form blocks
  'contact-form':         contactFormBlockSchema,
  'admission-form':       admissionFormBlockSchema,
  'feedback-form':        feedbackFormBlockSchema,
  'search-bar':           searchBarBlockSchema,
  'login-form':           loginFormBlockSchema,
  'signup-form':          signupFormBlockSchema,
  'register-form':        signupFormBlockSchema,
  // Developer blocks
  'customHtml':           customHtmlBlockSchema,
  'custom-html':          customHtmlBlockSchema,
  // Batch 3
  'image-gallery':        imageGalleryBlockSchema,
  'video-player':         videoPlayerBlockSchema,
  'audio-player':         audioPlayerBlockSchema,
  'pdf-viewer':           pdfViewerBlockSchema,
  'file-download':        fileDownloadBlockSchema,
  'embedded-map':         embeddedMapBlockSchema,
  'polls':                pollsBlockSchema,
  'quiz':                 quizBlockSchema,
  'calculator':           calculatorBlockSchema,
  'calendar':             calendarBlockSchema,
  'timetable':            timetableBlockSchema,
  'search-system':        searchSystemBlockSchema,
  'login':                loginBlockSchema,
  'register':             registerBlockSchema,
  'forgot-password':      forgotPasswordBlockSchema,
  'otp-verification':     otpVerificationBlockSchema,
  'profile-management':   profileManagementBlockSchema,
};

// Add global custom styling fields to all registered block schemas dynamically
export const baseBlockStyleFields = {
  customBgType: z.enum(['none', 'secondary', 'accent', 'color', 'image', 'video', 'gif']).default('none'),
  customBgValue: z.string().optional(),
  customTextColor: z.string().optional(),
  customBgOverlay: z.number().min(0).max(100).default(0),
  customPadding: z.enum(['none', 'sm', 'md', 'lg', 'xl']).default('none'),
};

for (const key of Object.keys(blockSchemas)) {
  const original = blockSchemas[key];
  if (original && typeof original.extend === 'function') {
    blockSchemas[key] = original.extend(baseBlockStyleFields);
  }
}


