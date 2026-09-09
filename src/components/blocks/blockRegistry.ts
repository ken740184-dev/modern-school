'use client';

// ─────────────────────────────────────────────────────────────────────────────
// BLOCK REGISTRY — Single source of truth for all block type → component mappings
// HomeRenderer reads from this file. Any new block must be added here.
// ─────────────────────────────────────────────────────────────────────────────

import { HeroBlock } from './HeroBlock';
import { Heading } from './Heading';
import { Paragraph } from './Paragraph';
import { TextBlock } from './TextBlock';
import { ImageBlock } from './ImageBlock';
import { VideoBlock } from './VideoBlock';
import { QuoteBlock } from './QuoteBlock';
import { FAQBlock } from './FAQBlock';
import { TimelineBlock } from './TimelineBlock';
import { CardsGrid } from './CardsGrid';
import { Glimpses } from './Glimpses';
import { TableBlock } from './TableBlock';
import { StatsCounter } from './StatsCounter';
import { AnnouncementsBlock } from './Announcements';
import { CTABannerBlock } from './CTABanner';
import { MapLocationBlock } from './MapLocation';
import { StatsExpandedBlock } from './StatsExpanded';
import { TeamShowcaseBlock } from './TeamShowcase';
import { VideoEmbedBlock } from './VideoEmbed';
import { ImageLayout } from './ImageLayout';
import { MasonryGlimpses } from './MasonryGlimpses';
import { FeaturedGlimpses } from './FeaturedGlimpses';
import { EqualGridGlimpses } from './EqualGridGlimpses';
import { HorizontalScrollGlimpses } from './HorizontalScrollGlimpses';
import { FullscreenSlideshow } from './FullscreenSlideshow';
import { VideoGlimpses } from './VideoGlimpses';

// ── Data Blocks (Firebase-connected) ────────────────────────────────────────
import { NoticesFeed } from './NoticesFeed';
import { BlogPosts } from './BlogPosts';
import { FacultyList } from './FacultyList';
import { StudentAchievements } from './StudentAchievements';
import { EventsDynamic } from './EventsDynamic';
import { CoursesBlock } from './CoursesBlock';
import { UserProfilesBlock } from './UserProfilesBlock';

// ── Form Blocks ───────────────────────────────────────────────────────────────
import { ContactForm } from './ContactForm';
import { AdmissionForm } from './AdmissionForm';
import { FeedbackForm } from './FeedbackForm';
import { SearchBarBlock } from './SearchBarBlock';
import { LoginFormBlock } from './LoginFormBlock';
import { SignupFormBlock } from './SignupFormBlock';

// Layout Blocks
import { Container } from './Container';
import { Grid } from './Grid';
import { Columns } from './Columns';
import { Tabs } from './Tabs';
import { AccordionLayout } from './AccordionLayout';
import { Carousel } from './Carousel';
import { SectionWrapper } from './SectionWrapper';
import { SplitLayout } from './SplitLayout';
import { CustomHtmlBlock } from './CustomHtmlBlock';

// ── Batch 3 Blocks ────────────────────────────────────────────────────────────
import { ImageGalleryBlock } from './ImageGalleryBlock';
import { VideoPlayerBlock } from './VideoPlayerBlock';
import { AudioPlayerBlock } from './AudioPlayerBlock';
import { PdfViewerBlock } from './PdfViewerBlock';
import { FileDownloadBlock } from './FileDownloadBlock';
import { EmbeddedMapBlock } from './EmbeddedMapBlock';
import { PollsBlock } from './PollsBlock';
import { QuizBlock } from './QuizBlock';
import { CalculatorBlock } from './CalculatorBlock';
import { CalendarBlock } from './CalendarBlock';
import { TimetableBlock } from './TimetableBlock';
import { SearchSystemBlock } from './SearchSystemBlock';
import { LoginBlock } from './LoginBlock';
import { RegisterBlock } from './RegisterBlock';
import { ForgotPasswordBlock } from './ForgotPasswordBlock';
import { OtpVerificationBlock } from './OtpVerificationBlock';
import { ProfileManagementBlock } from './ProfileManagementBlock';

export const componentMap: Record<string, any> = {
  // ── Content Blocks ──────────────────────────────────────────────────────────
  hero:              HeroBlock,
  'hero-block':      HeroBlock,
  'hero-section':    HeroBlock,
  heading:           Heading,
  h1:                Heading,
  h2:                Heading,
  h3:                Heading,
  paragraph:         TextBlock,
  text:              TextBlock,
  'text-block':      TextBlock,
  'rich-text':       TextBlock,
  image:             ImageBlock,
  'image-block':     ImageBlock,
  video:             VideoBlock,
  'video-block':     VideoBlock,
  quote:             QuoteBlock,
  'quote-block':     QuoteBlock,
  faq:               FAQBlock,
  'faq-block':       FAQBlock,
  timeline:          TimelineBlock,
  'timeline-block':  TimelineBlock,
  cards:             CardsGrid,
  'cards-grid':      CardsGrid,
  'card-grid':       CardsGrid,
  table:             TableBlock,
  'table-block':     TableBlock,
  stats:             StatsCounter,
  'stats-counter':   StatsCounter,
  announcements:     AnnouncementsBlock,
  'stats-expanded':  StatsExpandedBlock,
  'cta-banner':      CTABannerBlock,
  'cta':             CTABannerBlock,
  'team-showcase':   TeamShowcaseBlock,
  'team':            TeamShowcaseBlock,
  'video-embed':     VideoEmbedBlock,
  'image-layout':    ImageLayout,

  // ── Data Blocks ───────────────────────────────────────────────────────────
  'notices-feed':         NoticesFeed,
  'blog-posts':           BlogPosts,
  'blog':                 BlogPosts,
  'faculty-list':         FacultyList,
  'student-achievements': StudentAchievements,
  'achievements':         StudentAchievements,
  'events-dynamic':       EventsDynamic,
  'courses':              CoursesBlock,
  'courses-block':        CoursesBlock,
  'user-profiles':        UserProfilesBlock,

  // ── Form Blocks ────────────────────────────────────────────────────────────
  'contact-form':    ContactForm,
  'admission-form':  AdmissionForm,
  'feedback-form':   FeedbackForm,
  'search-bar':      SearchBarBlock,
  'login-form':      LoginFormBlock,
  'signup-form':     SignupFormBlock,
  'register-form':   SignupFormBlock,
  'map-location':    MapLocationBlock,
  map:               MapLocationBlock,

  // ── Glimpses / Gallery blocks (current names) ────────────────────────────────
  glimpses:                    Glimpses,
  'masonry-glimpses':          MasonryGlimpses,
  'featured-glimpses':         FeaturedGlimpses,
  'equal-grid-glimpses':       EqualGridGlimpses,
  'horizontal-scroll-glimpses': HorizontalScrollGlimpses,
  'fullscreen-slideshow':      FullscreenSlideshow,
  'slideshow':                 FullscreenSlideshow,
  'video-glimpses':            VideoGlimpses,

  // ── Legacy gallery aliases (database may still store these exact strings) ────
  gallery:                     Glimpses,
  'masonry-gallery':           MasonryGlimpses,
  'featured-gallery':          FeaturedGlimpses,
  'equal-grid-gallery':        EqualGridGlimpses,
  'horizontal-scroll-gallery': HorizontalScrollGlimpses,
  'video-gallery':             VideoGlimpses,

  // ── Layout Blocks ────────────────────────────────────────────────────────────
  container:         Container,
  grid:              Grid,
  columns:           Columns,
  column:            Columns,
  tabs:              Tabs,
  accordion:         AccordionLayout,
  'accordion-layout': AccordionLayout,
  carousel:          Carousel,
  section:           SectionWrapper,
  'section-wrapper': SectionWrapper,
  split:             SplitLayout,
  'split-layout':    SplitLayout,
  // ── Developer Blocks ─────────────────────────────────────────────────────
  customHtml:          CustomHtmlBlock,
  customhtml:          CustomHtmlBlock,   // HomeRenderer lowercases all types
  'custom-html':       CustomHtmlBlock,
  'custom-html-block': CustomHtmlBlock,

  // ── Batch 3 Blocks ────────────────────────────────────────────────────────
  'image-gallery':      ImageGalleryBlock,
  'imagegallery':       ImageGalleryBlock,
  'video-player':       VideoPlayerBlock,
  'videoplayer':        VideoPlayerBlock,
  'audio-player':       AudioPlayerBlock,
  'audioplayer':        AudioPlayerBlock,
  'pdf-viewer':         PdfViewerBlock,
  'pdfviewer':          PdfViewerBlock,
  'file-download':      FileDownloadBlock,
  'filedownload':       FileDownloadBlock,
  'embedded-map':       EmbeddedMapBlock,
  'embeddedmap':        EmbeddedMapBlock,
  'polls':              PollsBlock,
  'poll':               PollsBlock,
  'quiz':               QuizBlock,
  'calculator':         CalculatorBlock,
  'calendar':           CalendarBlock,
  'timetable':          TimetableBlock,
  'search-system':      SearchSystemBlock,
  'searchsystem':       SearchSystemBlock,
  'login':              LoginBlock,
  'register':           RegisterBlock,
  'forgot-password':    ForgotPasswordBlock,
  'forgotpassword':     ForgotPasswordBlock,
  'otp-verification':   OtpVerificationBlock,
  'otpverification':    OtpVerificationBlock,
  'profile-management': ProfileManagementBlock,
  'profilemanagement':  ProfileManagementBlock,
};
