'use client';

import React, { useState, useEffect } from 'react';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { componentMap } from '@/components/blocks/blockRegistry';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { TextBlockFields } from './TextBlockFields';
import { CustomHtmlFields } from './CustomHtmlFields';
import { Loader2, Plus, Trash2, Layers } from 'lucide-react';
import { blockSchemas } from '@/lib/blocks';
import { AdminRecursiveEditor } from './AdminRecursiveEditor';
import { updateBlock } from '@/firebase/services/blocks';
import { useToast } from '@/hooks/use-toast';
import { AdminImageUploadField } from './admin-image-upload-field';
import { AdminTagInput } from './admin-tag-input';

interface BlockEditorDialogProps {
  block: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (updatedData?: any) => void;
  isNested?: boolean;
}

const getDefaultValues = (type: string, existingData: any) => {
  const defaults: Record<string, any> = {
    hero: { title: '', subtitle: '', backgroundType: 'image', backgroundValue: '', layout: 'centered', buttons: [], titleAccentWords: [] },
    heading: { text: '', size: 'h2', alignment: 'center' },
    paragraph: { content: '', fontFamily:'default', fontSize:'base', fontWeight:'normal', lineHeight:'relaxed', letterSpacing:'normal', textTransform:'none', textDecoration:'none', alignment:'left', maxWidth:'prose', columns:1, columnGap:'md', columnDivider:false, paddingTop:'md', paddingBottom:'md', paddingX:'md', marginTop:'none', marginBottom:'none', backgroundPattern:'none', backgroundPatternOpacity:20, borderRadius:'none', border:false, borderStyle:'solid', shadow:'none', showTopAccentLine:false, showBottomAccentLine:false, accentLineColor:'#3b82f6', accentLineWidth:'md', showQuoteIcon:false, showDividerAbove:false, showDividerBelow:false, dividerStyle:'solid', animation:'none', animationDelay:'0' },
    customHtml: { title:'Custom HTML Block', htmlContent:'', sandboxed:false, iframeHeight:400, executeScripts:false, wrapInContainer:true, padding:'md' },
    'custom-html': { title:'Custom HTML Block', htmlContent:'', sandboxed:false, iframeHeight:400, executeScripts:false, wrapInContainer:true, padding:'md' },
    text: { content: '', fontFamily:'default', fontSize:'base', fontWeight:'normal', lineHeight:'relaxed', letterSpacing:'normal', textTransform:'none', textDecoration:'none', alignment:'left', maxWidth:'prose', columns:1, columnGap:'md', columnDivider:false, paddingTop:'md', paddingBottom:'md', paddingX:'md', marginTop:'none', marginBottom:'none', backgroundPattern:'none', backgroundPatternOpacity:20, borderRadius:'none', border:false, borderStyle:'solid', shadow:'none', showTopAccentLine:false, showBottomAccentLine:false, accentLineColor:'#3b82f6', accentLineWidth:'md', showQuoteIcon:false, showDividerAbove:false, showDividerBelow:false, dividerStyle:'solid', animation:'none', animationDelay:'0' },
    image: { src: '', alt: '', width: 'large', alignment: 'center' },
    video: { videoUrl: '', title: '', subtitle: '' },
    faq: { title: 'FAQ', items: [] },
    timeline: { title: 'History', items: [] },
    cards: { title: 'Features', items: [] },
    Glimpses: { title: 'Glimpses', items: [] },
    announcements: { title: 'Announcements', announcements: [] },
    'stats-expanded': { title: 'Stats', items: [] },
    'cta-banner': { heading: 'Ready to join?', subtext: '', btns: [] },
    'team-showcase': { title: 'Our Team', items: [] },
    'video-embed': { title: 'Featured Video', videoUrl: '', thumbnailUrl: '' },
    'map-location': { title: 'Our Location', address: '', email: '', phone: '' },
    container: { childBlocks: [] },
    grid: { columns: 3, childBlocks: [] },
    columns: { leftBlocks: [], rightBlocks: [] },
    tabs: { tabs: [] },
    section: { childBlocks: [] },
    carousel: { slides: [] },
    accordion: { items: [] },
    split: { split: '50/50', gap: 'md', leftBlocks: [], rightBlocks: [] },
    'image-layout': { title: '', layout: 'mosaic', items: [] },
    'masonry-Glimpses': { title: 'Our Glimpses', columns: 3, mediaType: 'images', items: [], filterOptions: [] },
    'featured-Glimpses': { title: 'Featured Collection', featuredItem: { mediaUrl: '', mediaType: 'image' }, gridItems: [], gridColumns: 2, mediaType: 'images' },
    'equal-grid-Glimpses': { title: 'Glimpses Grid', columns: 3, aspectRatio: '1:1', hoverStyle: 'overlay', items: [] },
    'horizontal-scroll-Glimpses': { title: 'Filmstrip Glimpses', itemWidth: 'md', itemHeight: 'md', items: [] },
    'fullscreen-slideshow': { height: '75vh', autoplay: true, autoplayDelay: 5000, transition: 'fade', items: [] },
    'video-Glimpses': { title: 'Video Glimpses', columns: 3, videoSource: 'mixed', items: [] },
    // ── Data Blocks ──────────────────────────────────────────────────────────
    'notices-feed': { title: 'Notices', columns: 2, maxItems: 9, cardStyle: 'bordered', sortBy: 'pinned-first', showSearch: true, showFilters: true, filterByType: [] },
    'blog-posts': { title: 'Latest Posts', columns: 3, maxItems: 9, cardStyle: 'image-top', sortBy: 'date-desc', showSearch: true, showFilters: true },
    'blog': { title: 'Latest Posts', columns: 3, maxItems: 9, cardStyle: 'image-top', sortBy: 'date-desc', showSearch: true, showFilters: true },
    'faculty-list': { title: 'Our Faculty', columns: 3, cardStyle: 'photo-card', showSearch: true, showSocialLinks: true, showBio: true, animation: 'staggered' },
    'student-achievements': { title: 'Achievements', columns: 3, maxItems: 12, cardStyle: 'trophy-card', animation: 'staggered' },
    'achievements': { title: 'Achievements', columns: 3, maxItems: 12, cardStyle: 'trophy-card', animation: 'staggered' },
    'events-dynamic': { title: 'Upcoming Events', maxItems: 6, cardStyle: 'detailed', sortBy: 'date-asc', showFilters: true, showPastEvents: false },
    'courses': { title: 'Our Courses', columns: 3, maxItems: 9, cardStyle: 'image-card', showSearch: true, viewAllLabel: 'View All' },
    'courses-block': { title: 'Our Courses', columns: 3, maxItems: 9, cardStyle: 'image-card', showSearch: true, viewAllLabel: 'View All' },
    'user-profiles': { title: 'Team', columns: 3, role: 'all', cardStyle: 'photo-card', showContact: false, requireAuth: false },
    // ── Form Blocks ───────────────────────────────────────────────────────────
    'contact-form': { title: 'Contact Us', fields: [], submitLabel: 'Send Message', layout: 'single-column', style: 'bordered', saveToFirebase: true },
    'admission-form': { title: 'Admission Application', sections: [], submitLabel: 'Submit Application', saveToFirebase: true, fileUploadFields: [] },
    'feedback-form': { title: 'Share Your Feedback', showRating: true, ratingLabel: 'Rate your experience', fields: [], submitLabel: 'Submit Feedback', anonymous: false, saveToFirebase: true, targetType: 'general' },
    'search-bar': { placeholder: 'Search...', searchTarget: 'all', style: 'bordered', showResults: true, width: 'large', alignment: 'center' },
    'login-form': { title: 'Welcome Back', subtitle: 'Sign in to your account', style: 'card', allowedRoles: ['all'], showRegisterLink: true, showForgotPassword: true, redirectAfterLogin: '/', inputStyle: 'bordered', submitLabel: 'Sign In' },
    'signup-form': { title: 'Create Account', subtitle: 'Join us today', style: 'card', role: 'user', fields: [], requireEmailVerification: false, redirectAfterRegister: '/', inputStyle: 'bordered', submitLabel: 'Create Account' },
    'register-form': { title: 'Create Account', subtitle: 'Join us today', style: 'card', role: 'user', fields: [], requireEmailVerification: false, redirectAfterRegister: '/', inputStyle: 'bordered', submitLabel: 'Create Account' },
    // ── Batch 3 Blocks ───────────────────────────────────────────────────────
    'image-gallery': { title: '', layout: 'grid', columns: 3, items: [], showFilters: false, showSearch: false, lightbox: true, hoverEffect: 'overlay' },
    'video-player': { title: '', videoUrl: '', videoType: 'youtube', aspectRatio: '16:9', autoplay: false, muted: false, loop: false },
    'audio-player': { title: '', tracks: [], style: 'card', accentColor: '#3b82f6' },
    'pdf-viewer': { title: '', pdfUrl: '', height: 'md', showDownloadButton: true },
    'file-download': { title: '', items: [], style: 'list' },
    'embedded-map': { title: '', embedUrl: '', height: 'md', showContactPanel: false, contactInfo: { address: '', phone: '' } },
    'polls': { question: '', options: [], allowMultiple: false, showResults: 'after-vote' },
    'quiz': { title: '', questions: [], passingScore: 60, timeLimit: 0 },
    'calculator': { title: '', calculatorType: 'basic', resultLabel: 'Result' },
    'calendar': { title: '', dataSource: 'static', staticEvents: [], defaultView: 'month' },
    'timetable': { title: '', style: 'grid', highlightToday: true, periods: [], cells: [] },
    'search-system': { placeholder: 'Search...', style: 'bar', resultsLayout: 'list', showFilters: false },
    'login': { title: 'Sign In', style: 'card', redirectAfterLogin: '/', submitLabel: 'Sign In', showRegisterLink: true },
    'register': { title: 'Create Account', style: 'card', defaultRole: 'user', redirectAfterRegister: '/', requireEmailVerification: false },
    'forgot-password': { title: 'Reset Password', successMessage: 'Check your email for a reset link.', submitLabel: 'Send Reset Link' },
    'otp-verification': { title: 'Verify OTP', otpLength: 6, resendDelay: 60 },
    'profile-management': { title: 'My Profile', style: 'tabs', allowPhotoUpload: true },
  };

  const baseDefaults = {
    customBgType: 'none',
    customBgValue: '',
    customTextColor: '',
    customBgOverlay: 0,
    customPadding: 'none',
  };

  return { ...baseDefaults, ...(defaults[type] || {}), ...(existingData || {}) };
};

export function BlockEditorDialog({ block, open, onOpenChange, onUpdate, isNested = false }: BlockEditorDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingNestedBlock, setEditingNestedBlock] = useState<{block: any, index: number, fieldName: string} | null>(null);
  const { toast } = useToast();

  // Generate a unique form ID for this specific dialog instance
  const formId = React.useMemo(() => `form-${block.id || 'nested'}-${Math.random().toString(36).substr(2, 9)}`, [block.id]);

  const schema = blockSchemas[block.type] || z.any();
  
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: getDefaultValues(block.type, block.data)
  });

  // Reset form when block changes
  useEffect(() => {
    if (open) {
      form.reset(getDefaultValues(block.type, block.data));
    }
  }, [block, open, form]);

  const onSubmit = async (values: any) => {
    setIsSubmitting(true);
    try {
      // Clean up empty background images for hero
      if (block.type === 'hero' && values.backgroundType === 'image' && typeof values.backgroundValue === 'string') {
        values.backgroundValue = values.backgroundValue
          .split(',')
          .map((url: string) => url.trim())
          .filter(Boolean)
          .join(',');
      }
      // We always delegate the update to the parent component
      // This supports the draft-to-save workflow correctly.
      onUpdate(values);
      onOpenChange(false);
    } catch(e) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to apply changes.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveNested = (updatedData: any) => {
    if (!editingNestedBlock) return;
    
    const { fieldName, index } = editingNestedBlock;
    const currentBlocks = form.getValues(fieldName as any) || [];
    const newBlocks = [...currentBlocks];
    newBlocks[index] = { ...newBlocks[index], data: updatedData };
    
    form.setValue(fieldName as any, newBlocks as any, { shouldDirty: true });
    setEditingNestedBlock(null);
    toast({ title: 'Changes applied', description: 'Changes kept in draft. Save page structure to make permanent.' });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl border-2">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-2xl font-bold flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-sm uppercase tracking-wider">{block.type}</span>
              Edit Block Content
            </DialogTitle>
          </DialogHeader>
          
          <Form {...form}>
            <form 
              id={formId} 
              onSubmit={form.handleSubmit(onSubmit, (errors) => {
                console.error('Form Validation Errors:', JSON.stringify(errors, null, 2));
                toast({ 
                  variant: 'destructive', 
                  title: 'Validation Error', 
                  description: 'Please check the form for missing or invalid fields. Check console for details.' 
                });
              })} 
              className="space-y-8 py-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <RenderFields 
                  type={block.type} 
                  form={form} 
                  onEditNested={(nb, idx, field) => setEditingNestedBlock({block: nb, index: idx, fieldName: field})} 
                />
              </div>
            </form>
          </Form>

          <DialogFooter className="sticky bottom-0 bg-background pt-6 border-t mt-8">
            <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
            <Button type="submit" form={formId} disabled={isSubmitting} className="px-8">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isNested ? 'Apply Changes' : 'Save Block Settings'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {editingNestedBlock && (
        <BlockEditorDialog 
          block={editingNestedBlock.block}
          open={!!editingNestedBlock}
          onOpenChange={(isOpen) => !isOpen && setEditingNestedBlock(null)}
          onUpdate={handleSaveNested}
          isNested={true}
        />
      )}
    </>
  );
}

function RenderFields({ type, form, onEditNested }: { type: string, form: any, onEditNested: (block: any, index: number, field: string) => void }) {
  const { control, getValues, setValue, watch } = form;

  const renderRecursiveField = (name: string, label: string) => (
    <FormField control={control} name={name} render={({ field }) => (
      <FormItem className="col-span-2 p-6 border-2 border-dashed rounded-2xl bg-muted/20">
        <FormLabel className="text-xl font-black uppercase tracking-tight flex items-center gap-2 mb-6">
          <Layers className="w-5 h-5 text-primary" /> {label}
        </FormLabel>
        <AdminRecursiveEditor 
          blocks={field.value || []} 
          onChange={field.onChange} 
          onEditBlock={(block, _) => {
            const index = (field.value || []).findIndex((b: any) => b.id === block.id);
            onEditNested(block, index, name);
          }}
        />
      </FormItem>
    )} />
  );

  const renderListEditor = (name: string, label: string, itemFields: (index: number) => React.ReactNode, defaultItem: any = {}) => {
    const items = watch(name) || [];
    return (
      <div className="col-span-2 space-y-4">
        <FormLabel className="text-lg font-bold flex justify-between items-center">
          {label}
          <Button type="button" size="sm" variant="outline" onClick={() => setValue(name, [...items, defaultItem])}>
            <Plus className="w-4 h-4 mr-2" /> Add Item
          </Button>
        </FormLabel>
        <div className="space-y-4">
          {items.map((item: any, index: number) => (
            <div key={index} className="p-4 border rounded-xl bg-background shadow-sm space-y-4 relative">
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 text-destructive" 
                onClick={() => setValue(name, items.filter((_: any, i: number) => i !== index))}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {itemFields(index)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* --- CONTENT BLOCKS --- */}
      {type === 'hero' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Main Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name="subtitle" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name="backgroundType" render={({ field }) => (
            <FormItem><FormLabel>Background Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="image">Image</SelectItem><SelectItem value="video">Video</SelectItem><SelectItem value="gradient">Gradient</SelectItem><SelectItem value="solid">Solid</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="backgroundValue" render={({ field }) => {
            const bgType = watch('backgroundType');
            const isImage = bgType === 'image';
            if (!isImage) {
              return (
                <FormItem className="col-span-2">
                  <FormLabel>Background Value</FormLabel>
                  <FormControl>
                    <Input {...field} value={field.value || ''} />
                  </FormControl>
                </FormItem>
              );
            }

            // Parse list of image URLs from the comma-separated value
            const images = (field.value || '').split(',').map((img: string) => img.trim());
            if (images.length === 0) {
              images.push('');
            }

            const updateImage = (index: number, newValue: string) => {
              const updated = [...images];
              updated[index] = newValue;
              field.onChange(updated.join(','));
            };

            const addImage = () => {
              const updated = [...images, ''];
              field.onChange(updated.join(','));
            };

            const removeImage = (index: number) => {
              const updated = images.filter((_, i) => i !== index);
              field.onChange(updated.join(','));
            };

            return (
              <div className="col-span-2 space-y-4">
                <div className="flex justify-between items-center">
                  <FormLabel className="text-sm font-semibold">Hero Background Image(s) (Dynamic Slideshow)</FormLabel>
                  <Button type="button" size="sm" variant="outline" onClick={addImage} className="h-8">
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add Slide Image
                  </Button>
                </div>
                <div className="space-y-4">
                  {images.map((img: string, index: number) => (
                    <div key={index} className="flex gap-4 items-end border p-4 rounded-xl bg-muted/10 relative group">
                      <div className="flex-1">
                        <span className="text-xs text-muted-foreground font-semibold mb-2 block">
                          Slide #{index + 1}
                        </span>
                        <AdminImageUploadField 
                          value={img} 
                          onChange={(val) => updateImage(index, val)} 
                          previewAlt={`Hero Background Slide ${index + 1}`} 
                          folder="hero" 
                        />
                      </div>
                      {images.length > 1 && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive/10 mb-1" 
                          onClick={() => removeImage(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          }} />
        </>
      )}

      {type === 'heading' && (
        <>
          <FormField control={control} name="text" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Text</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="size" render={({ field }) => (
            <FormItem><FormLabel>Size</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="h1">H1</SelectItem><SelectItem value="h2">H2</SelectItem><SelectItem value="h3">H3</SelectItem><SelectItem value="h4">H4</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="alignment" render={({ field }) => (
            <FormItem><FormLabel>Alignment</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="left">Left</SelectItem><SelectItem value="center">Center</SelectItem><SelectItem value="right">Right</SelectItem></SelectContent></Select></FormItem>
          )} />
        </>
      )}

      {type === 'image' && (
        <>
          <FormField control={control} name="src" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Image" folder="content" /></FormItem>
          )} />
          <FormField control={control} name="alt" render={({ field }) => (
            <FormItem><FormLabel>Alt Text</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="width" render={({ field }) => (
            <FormItem><FormLabel>Width</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="full">Full</SelectItem><SelectItem value="large">Large</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="small">Small</SelectItem></SelectContent></Select></FormItem>
          )} />
        </>
      )}

      {type === 'faq' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>FAQ Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'FAQ Items', (i) => (
            <>
              <FormField control={control} name={`items.${i}.question`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Question</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.answer`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Answer</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { question: '', answer: '' })}
        </>
      )}

      {type === 'timeline' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Timeline Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Timeline Events', (i) => (
            <>
              <FormField control={control} name={`items.${i}.year`} render={({ field }) => (
                <FormItem><FormLabel>Year/Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.description`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { year: '', title: '', description: '' })}
        </>
      )}

      {type === 'cards' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Cards', (i) => (
            <>
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Card Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.badgeLabel`} render={({ field }) => (
                <FormItem><FormLabel>Badge</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.imageUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Card Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Card" folder="cards" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.description`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { title: '', badgeLabel: '', imageUrl: '', description: '' })}
        </>
      )}

      {type === 'Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Glimpses Images', (i) => (
            <>
              <FormField control={control} name={`items.${i}.imageUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Glimpses" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.category`} render={({ field }) => (
                <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { imageUrl: '', title: '', category: '' })}
        </>
      )}

      {type === 'announcements' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Section Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          {renderListEditor('announcements', 'Announcements', (i) => (
            <>
              <FormField control={control} name={`announcements.${i}.title`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Announcement Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`announcements.${i}.date`} render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`announcements.${i}.description`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={3} /></FormControl></FormItem>
              )} />
            </>
          ), { title: '', date: new Date().toISOString().split('T')[0], description: '' })}
        </>
      )}

      {type === 'stats-expanded' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Stat Items', (i) => (
            <>
              <FormField control={control} name={`items.${i}.number`} render={({ field }) => (
                <FormItem><FormLabel>Number (e.g. 100+)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.label`} render={({ field }) => (
                <FormItem><FormLabel>Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.iconName`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Lucide Icon Name</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { number: '', label: '', iconName: 'Zap' })}
        </>
      )}

      {type === 'cta-banner' && (
        <>
          <FormField control={control} name="heading" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="subtext" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Subtext</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="bgType" render={({ field }) => (
            <FormItem><FormLabel>Background Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="solid">Solid</SelectItem><SelectItem value="gradient">Gradient</SelectItem><SelectItem value="image">Image</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="bgValue" render={({ field }) => (
            <FormItem><FormLabel>Background Value (Color/URL)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          {renderListEditor('btns', 'Buttons', (i) => (
            <>
              <FormField control={control} name={`btns.${i}.label`} render={({ field }) => (
                <FormItem><FormLabel>Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`btns.${i}.link`} render={({ field }) => (
                <FormItem><FormLabel>Link</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { label: '', link: '', variant: 'primary' })}
        </>
      )}

      {type === 'team-showcase' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Team Members', (i) => (
            <>
              <FormField control={control} name={`items.${i}.name`} render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.designation`} render={({ field }) => (
                <FormItem><FormLabel>Designation</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.photoUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Photo URL</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Member" folder="team" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.email`} render={({ field }) => (
                <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.department`} render={({ field }) => (
                <FormItem><FormLabel>Department</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="col-span-2">
                <FormLabel>Areas of Expertise</FormLabel>
                <FormField control={control} name={`items.${i}.expertise`} render={({ field }) => (
                  <AdminTagInput 
                    value={field.value || []} 
                    onChange={field.onChange} 
                  />
                )} />
              </div>
              <FormField control={control} name={`items.${i}.bio`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Bio</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { name: '', designation: '', photoUrl: '', bio: '', email: '', department: '' })}
        </>
      )}

      {type === 'video-embed' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name="videoUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Embed URL (YouTube/Vimeo)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="thumbnailUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Thumbnail Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Video" folder="video" /></FormItem>
          )} />
        </>
      )}

      {type === 'map-location' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name="address" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Address</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="embedUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Google Maps Embed URL</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="phone" render={({ field }) => (
            <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="email" render={({ field }) => (
            <FormItem><FormLabel>Email</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
        </>
      )}

      {/* --- LAYOUT BLOCKS --- */}
      {['container', 'grid', 'section'].includes(type) && renderRecursiveField('childBlocks', 'Nested Blocks')}

      {type === 'columns' && (
        <>
          {renderRecursiveField('leftBlocks', 'Left Column Content')}
          {renderRecursiveField('rightBlocks', 'Right Column Content')}
        </>
      )}

      {type === 'tabs' && renderListEditor('tabs', 'Tabs', (i) => (
        <>
          <FormField control={control} name={`tabs.${i}.label`} render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Tab Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name={`tabs.${i}.childBlocks`} render={({ field }) => (
            <FormItem className="col-span-2">
              <FormLabel>Tab Content (Blocks)</FormLabel>
              <AdminRecursiveEditor 
                blocks={field.value || []} 
                onChange={field.onChange} 
                onEditBlock={(block, _) => {
                  const index = (field.value || []).findIndex((b: any) => b.id === block.id);
                  onEditNested(block, index, `tabs.${i}.childBlocks`);
                }}
              />
            </FormItem>
          )} />
        </>
      ), { label: '', childBlocks: [] })}

      {type === 'accordion' && renderListEditor('items', 'Accordion Items', (i) => (
        <>
          <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name={`items.${i}.childBlocks`} render={({ field }) => (
            <FormItem className="col-span-2">
               <FormLabel>Content Blocks</FormLabel>
               <AdminRecursiveEditor 
                 blocks={field.value || []} 
                 onChange={field.onChange} 
                 onEditBlock={(block, _) => {
                   const index = (field.value || []).findIndex((b: any) => b.id === block.id);
                   onEditNested(block, index, `items.${i}.childBlocks`);
                 }}
               />
            </FormItem>
          )} />
        </>
      ), { title: '', childBlocks: [] })}

      {type === 'carousel' && renderListEditor('slides', 'Slides', (i) => (
        <FormField control={control} name={`slides.${i}.childBlocks`} render={({ field }) => (
          <FormItem className="col-span-2">
             <FormLabel>Slide Content</FormLabel>
             <AdminRecursiveEditor 
               blocks={field.value || []} 
               onChange={field.onChange} 
               onEditBlock={(block, _) => {
                 const index = (field.value || []).findIndex((b: any) => b.id === block.id);
                 onEditNested(block, index, `slides.${i}.childBlocks`);
               }}
             />
          </FormItem>
        )} />
      ), { childBlocks: [] })}

      {type === 'split' && (
        <>
          <FormField control={control} name="split" render={({ field }) => (
            <FormItem><FormLabel>Split Ratio</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="50/50">50/50</SelectItem><SelectItem value="40/60">40/60</SelectItem><SelectItem value="60/40">60/40</SelectItem><SelectItem value="33/67">33/67</SelectItem><SelectItem value="67/33">67/33</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="gap" render={({ field }) => (
            <FormItem><FormLabel>Gap Size</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem><SelectItem value="xl">Extra Large</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderRecursiveField('leftBlocks', 'Left Column Content')}
          {renderRecursiveField('rightBlocks', 'Right Column Content')}
        </>
      )}

      {type === 'announcements' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Section Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          {renderListEditor('announcements', 'Announcements', (i) => (
            <>
              <FormField control={control} name={`announcements.${i}.title`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`announcements.${i}.date`} render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`announcements.${i}.description`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Description</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
              )} />
            </>
          ), { title: '', date: '', description: '' })}
        </>
      )}

      {type === 'stats-expanded' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          {renderListEditor('items', 'Stats', (i) => (
            <>
              <FormField control={control} name={`items.${i}.number`} render={({ field }) => (
                <FormItem><FormLabel>Number/Value</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.label`} render={({ field }) => (
                <FormItem><FormLabel>Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.iconName`} render={({ field }) => (
                <FormItem><FormLabel>Icon Name</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { number: '', label: '', iconName: 'Zap' })}
        </>
      )}

      {type === 'cta-banner' && (
        <>
          <FormField control={control} name="heading" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="subtext" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Subtext</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
          )} />
          {renderListEditor('btns', 'Buttons', (i) => (
            <>
              <FormField control={control} name={`btns.${i}.label`} render={({ field }) => (
                <FormItem><FormLabel>Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`btns.${i}.link`} render={({ field }) => (
                <FormItem><FormLabel>Link URL</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`btns.${i}.variant`} render={({ field }) => (
                <FormItem><FormLabel>Variant</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="primary">Primary</SelectItem><SelectItem value="secondary">Secondary</SelectItem><SelectItem value="outline">Outline</SelectItem></SelectContent></Select></FormItem>
              )} />
            </>
          ), { label: '', link: '', variant: 'primary' })}
        </>
      )}

      {type === 'image-layout' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Section Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={control} name="layout" render={({ field }) => (
            <FormItem><FormLabel>Layout Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="mosaic">Mosaic</SelectItem><SelectItem value="bento">Bento Grid</SelectItem><SelectItem value="overlap">Creative Overlap</SelectItem><SelectItem value="stack">Stack</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderListEditor('items', 'Layout Images', (i) => (
            <>
              <FormField control={control} name={`items.${i}.imageUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Layout Image" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.description`} render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl><FormMessage /></FormItem>
              )} />
            </>
          ), { imageUrl: '', title: '', description: '' })}
        </>
      )}

      {type === 'masonry-Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="subtitle" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="columns" render={({ field }) => (
            <FormItem><FormLabel>Columns (Desktop)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : parseInt(e.target.value))} value={field.value ?? ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="mediaType" render={({ field }) => (
            <FormItem><FormLabel>Allowed Media</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="images">Images Only</SelectItem><SelectItem value="videos">Videos Only</SelectItem><SelectItem value="mixed">Mixed</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderListEditor('items', 'Glimpses Items', (i) => (
            <>
              <FormField control={control} name={`items.${i}.mediaType`} render={({ field }) => (
                <FormItem><FormLabel>Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="image">Image</SelectItem><SelectItem value="video">Video</SelectItem></SelectContent></Select></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.mediaUrl`} render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Media URL</FormLabel>
                  <AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Media" folder="Glimpses" />
                </FormItem>
              )} />
              <FormField control={control} name={`items.${i}.category`} render={({ field }) => (
                <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { mediaUrl: '', mediaType: 'image', category: '', title: '' })}
        </>
      )}

      {type === 'featured-Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <div className="col-span-2 p-6 border rounded-3xl bg-primary/5 space-y-4">
            <h4 className="font-bold">Featured Main Item</h4>
            <FormField control={control} name="featuredItem.mediaUrl" render={({ field }) => (
              <FormItem><FormLabel>Media</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Featured" folder="Glimpses" /></FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={control} name="featuredItem.title" render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name="featuredItem.category" render={({ field }) => (
                <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </div>
          </div>
          {renderListEditor('gridItems', 'Supporting Grid Items', (i) => (
            <>
              <FormField control={control} name={`gridItems.${i}.mediaUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Grid Item" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`gridItems.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`gridItems.${i}.category`} render={({ field }) => (
                <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { mediaUrl: '', mediaType: 'image', category: '', title: '' })}
        </>
      )}

      {type === 'equal-grid-Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="aspectRatio" render={({ field }) => (
            <FormItem><FormLabel>Aspect Ratio</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="1:1">1:1 Square</SelectItem><SelectItem value="4:3">4:3 Photo</SelectItem><SelectItem value="16:9">16:9 Video</SelectItem><SelectItem value="3:2">3:2 Standard</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="hoverStyle" render={({ field }) => (
            <FormItem><FormLabel>Hover Animation</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="overlay">Dark Overlay</SelectItem><SelectItem value="lift">Card Lift</SelectItem><SelectItem value="zoom">Inner Zoom</SelectItem><SelectItem value="border-glow">Border Glow</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderListEditor('items', 'Grid Media', (i) => (
            <>
              <FormField control={control} name={`items.${i}.mediaUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Grid" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { mediaUrl: '', mediaType: 'image', title: '' })}
        </>
      )}

      {type === 'horizontal-scroll-Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="itemWidth" render={({ field }) => (
            <FormItem><FormLabel>Item Width</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="autoScroll" render={({ field }) => (
            <FormItem><FormLabel>Auto Scroll</FormLabel><Select onValueChange={v => field.onChange(v === 'true')} defaultValue={String(field.value)}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="true">Enabled</SelectItem><SelectItem value="false">Disabled</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderListEditor('items', 'Scroll Items', (i) => (
            <>
              <FormField control={control} name={`items.${i}.mediaUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Scroll" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { mediaUrl: '', mediaType: 'image', title: '' })}
        </>
      )}

      {type === 'fullscreen-slideshow' && (
        <>
          <FormField control={control} name="height" render={({ field }) => (
            <FormItem><FormLabel>Section Height</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="50vh">Half Screen (50vh)</SelectItem><SelectItem value="75vh">Three Quarters (75vh)</SelectItem><SelectItem value="100vh">Full Screen (100vh)</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="transition" render={({ field }) => (
            <FormItem><FormLabel>Transition</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="fade">Smooth Fade</SelectItem><SelectItem value="slide">Horizontal Slide</SelectItem><SelectItem value="zoom">Immersive Zoom</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="autoplayDelay" render={({ field }) => (
            <FormItem><FormLabel>Autoplay Delay (ms)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : parseInt(e.target.value))} value={field.value ?? 5000} /></FormControl></FormItem>
          )} />
          {renderListEditor('items', 'Slides', (i) => (
            <>
              <FormField control={control} name={`items.${i}.mediaUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Slide" folder="Glimpses" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.overlayTitle`} render={({ field }) => (
                <FormItem><FormLabel>Overlay Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.overlaySubtitle`} render={({ field }) => (
                <FormItem><FormLabel>Overlay Subtitle</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { mediaUrl: '', mediaType: 'image', overlayTitle: '', overlaySubtitle: '' })}
        </>
      )}

      {type === 'video-Glimpses' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Glimpses Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="columns" render={({ field }) => (
            <FormItem><FormLabel>Columns</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.value === '' ? '' : parseInt(e.target.value))} value={field.value ?? ''} /></FormControl></FormItem>
          )} />
          {renderListEditor('items', 'Videos', (i) => (
            <>
              <FormField control={control} name={`items.${i}.videoUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Video URL (YouTube/Vimeo)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.duration`} render={({ field }) => (
                <FormItem><FormLabel>Duration (e.g. 05:20)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { videoUrl: '', title: '', duration: '' })}
        </>
      )}

      {['paragraph', 'text', 'text-block', 'rich-text'].includes(type) && (
        <TextBlockFields control={control} />
      )}

      {['customHtml', 'custom-html', 'custom-html-block'].includes(type) && (
        <CustomHtmlFields control={control} watch={watch} />
      )}

      {/* ── DATA BLOCKS ─────────────────────────────────────────────────── */}
      {['notices-feed', 'blog-posts', 'blog', 'faculty-list', 'student-achievements', 'achievements', 'events-dynamic', 'courses', 'courses-block', 'user-profiles'].includes(type) && (
        <>
          <FormField control={control} name="eyebrowLabel" render={({ field }) => (
            <FormItem><FormLabel>Eyebrow Label</FormLabel><FormControl><Input {...field} value={field.value || ''} placeholder="e.g. LATEST" /></FormControl></FormItem>
          )} />
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="subtitle" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Subtitle</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />

          {/* columns */}
          {['notices-feed','blog-posts','blog','faculty-list','student-achievements','achievements','courses','courses-block','user-profiles'].includes(type) && (
            <FormField control={control} name="columns" render={({ field }) => (
              <FormItem><FormLabel>Columns</FormLabel>
                <Select onValueChange={v => field.onChange(parseInt(v))} defaultValue={String(field.value)}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {['notices-feed'].includes(type) && <SelectItem value="1">1</SelectItem>}
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    {['faculty-list','student-achievements','achievements','user-profiles'].includes(type) && <SelectItem value="4">4</SelectItem>}
                  </SelectContent>
                </Select>
              </FormItem>
            )} />
          )}

          {/* maxItems */}
          {['notices-feed','blog-posts','blog','student-achievements','achievements','events-dynamic','courses','courses-block'].includes(type) && (
            <FormField control={control} name="maxItems" render={({ field }) => (
              <FormItem><FormLabel>Max Items</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value) || 9)} value={field.value ?? 9} /></FormControl></FormItem>
            )} />
          )}

          {/* cardStyle */}
          <FormField control={control} name="cardStyle" render={({ field }) => (
            <FormItem><FormLabel>Card Style</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  {type === 'notices-feed' && <><SelectItem value="bordered">Bordered</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="pinned-highlight">Pinned Highlight</SelectItem></>}
                  {['blog-posts','blog'].includes(type) && <><SelectItem value="image-top">Image Top</SelectItem><SelectItem value="horizontal">Horizontal</SelectItem><SelectItem value="minimal">Minimal</SelectItem></>}
                  {type === 'faculty-list' && <><SelectItem value="photo-card">Photo Card</SelectItem><SelectItem value="horizontal">Horizontal</SelectItem><SelectItem value="minimal-list">Minimal List</SelectItem></>}
                  {['student-achievements','achievements'].includes(type) && <><SelectItem value="trophy-card">Trophy Card</SelectItem><SelectItem value="timeline">Timeline</SelectItem><SelectItem value="minimal">Minimal</SelectItem></>}
                  {type === 'events-dynamic' && <><SelectItem value="detailed">Detailed</SelectItem><SelectItem value="compact">Compact</SelectItem><SelectItem value="calendar-card">Calendar Card</SelectItem></>}
                  {['courses','courses-block'].includes(type) && <><SelectItem value="image-card">Image Card</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="detailed">Detailed</SelectItem></>}
                  {type === 'user-profiles' && <><SelectItem value="photo-card">Photo Card</SelectItem><SelectItem value="minimal">Minimal</SelectItem></>}
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          {/* sortBy */}
          {['notices-feed','blog-posts','blog','events-dynamic'].includes(type) && (
            <FormField control={control} name="sortBy" render={({ field }) => (
              <FormItem><FormLabel>Sort Order</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    {type === 'notices-feed' && <><SelectItem value="pinned-first">Pinned First</SelectItem><SelectItem value="date-desc">Newest First</SelectItem><SelectItem value="date-asc">Oldest First</SelectItem></>}
                    {['blog-posts','blog'].includes(type) && <><SelectItem value="date-desc">Newest First</SelectItem><SelectItem value="date-asc">Oldest First</SelectItem><SelectItem value="featured-first">Featured First</SelectItem></>}
                    {type === 'events-dynamic' && <><SelectItem value="date-asc">Date Ascending</SelectItem><SelectItem value="date-desc">Date Descending</SelectItem></>}
                  </SelectContent>
                </Select>
              </FormItem>
            )} />
          )}

          {/* boolean toggles */}
          {['notices-feed','blog-posts','blog','faculty-list','courses','courses-block'].includes(type) && (
            <FormField control={control} name="showSearch" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Search Bar</FormLabel></FormItem>
            )} />
          )}
          {['notices-feed','blog-posts','blog','events-dynamic'].includes(type) && (
            <FormField control={control} name="showFilters" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Filter Pills</FormLabel></FormItem>
            )} />
          )}
          {type === 'events-dynamic' && (
            <FormField control={control} name="showPastEvents" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Past Events</FormLabel></FormItem>
            )} />
          )}
          {type === 'faculty-list' && (
            <><FormField control={control} name="showSocialLinks" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Social Links</FormLabel></FormItem>
            )} />
            <FormField control={control} name="showBio" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Bio on Hover</FormLabel></FormItem>
            )} /></>
          )}
          {type === 'user-profiles' && (
            <><FormField control={control} name="showContact" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Contact Details</FormLabel></FormItem>
            )} />
            <FormField control={control} name="requireAuth" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Require Login</FormLabel></FormItem>
            )} />
            <FormField control={control} name="role" render={({ field }) => (
              <FormItem><FormLabel>Filter by Role</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="all">All Roles</SelectItem><SelectItem value="student">Students</SelectItem><SelectItem value="teacher">Teachers</SelectItem><SelectItem value="admin">Admins</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} /></>
          )}

          {/* viewAll for courses */}
          {['courses','courses-block'].includes(type) && (
            <><FormField control={control} name="viewAllLabel" render={({ field }) => (
              <FormItem><FormLabel>View All Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="viewAllLink" render={({ field }) => (
              <FormItem><FormLabel>View All URL</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} /></>
          )}

          {/* animation */}
          {['faculty-list','student-achievements','achievements'].includes(type) && (
            <FormField control={control} name="animation" render={({ field }) => (
              <FormItem><FormLabel>Animation</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="staggered">Staggered Fade-In</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
          )}
        </>
      )}

      {/* ── FORM BLOCKS ─────────────────────────────────────────────────── */}
      {['contact-form','admission-form','feedback-form','search-bar','login-form','signup-form','register-form'].includes(type) && (
        <>
          {type !== 'search-bar' && (
            <><FormField control={control} name="title" render={({ field }) => (
              <FormItem><FormLabel>Form Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="subtitle" render={({ field }) => (
              <FormItem><FormLabel>Subtitle</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} /></>
          )}

          {/* style pickers */}
          {['contact-form'].includes(type) && (
            <><FormField control={control} name="style" render={({ field }) => (
              <FormItem><FormLabel>Input Style</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="bordered">Bordered</SelectItem><SelectItem value="underline-only">Underline Only</SelectItem><SelectItem value="filled">Filled</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="layout" render={({ field }) => (
              <FormItem><FormLabel>Layout</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="single-column">Single Column</SelectItem><SelectItem value="two-column">Two Column</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} /></>
          )}

          {['login-form','signup-form','register-form'].includes(type) && (
            <><FormField control={control} name="style" render={({ field }) => (
              <FormItem><FormLabel>Form Layout Style</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="card">Card (Centered)</SelectItem><SelectItem value="split">Split Panel</SelectItem><SelectItem value="minimal">Minimal</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="inputStyle" render={({ field }) => (
              <FormItem><FormLabel>Input Style</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="bordered">Bordered</SelectItem><SelectItem value="underline">Underline</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} /></>
          )}

          {/* submit / success */}
          {['contact-form','admission-form','feedback-form'].includes(type) && (
            <><FormField control={control} name="submitLabel" render={({ field }) => (
              <FormItem><FormLabel>Submit Button Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="successMessage" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Success Message</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="sendToEmail" render={({ field }) => (
              <FormItem><FormLabel>Send To Email (optional)</FormLabel><FormControl><Input {...field} value={field.value || ''} type="email" /></FormControl></FormItem>
            )} />
            <FormField control={control} name="saveToFirebase" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Save to Firebase</FormLabel></FormItem>
            )} /></>
          )}

          {/* login extras */}
          {type === 'login-form' && (
            <><FormField control={control} name="redirectAfterLogin" render={({ field }) => (
              <FormItem><FormLabel>Redirect After Login</FormLabel><FormControl><Input {...field} value={field.value || '/'} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="submitLabel" render={({ field }) => (
              <FormItem><FormLabel>Button Label</FormLabel><FormControl><Input {...field} value={field.value || 'Sign In'} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="showRegisterLink" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Register Link</FormLabel></FormItem>
            )} />
            <FormField control={control} name="showForgotPassword" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Forgot Password</FormLabel></FormItem>
            )} /></>
          )}

          {/* signup extras */}
          {['signup-form','register-form'].includes(type) && (
            <><FormField control={control} name="role" render={({ field }) => (
              <FormItem><FormLabel>Default User Role</FormLabel><FormControl><Input {...field} value={field.value || 'user'} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="redirectAfterRegister" render={({ field }) => (
              <FormItem><FormLabel>Redirect After Register</FormLabel><FormControl><Input {...field} value={field.value || '/'} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="requireEmailVerification" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Require Email Verification</FormLabel></FormItem>
            )} />
            <FormField control={control} name="termsText" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Terms & Conditions Text (optional)</FormLabel><FormControl><Textarea {...field} rows={2} value={field.value || ''} /></FormControl></FormItem>
            )} /></>
          )}

          {/* feedback extras */}
          {type === 'feedback-form' && (
            <><FormField control={control} name="showRating" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Star Rating</FormLabel></FormItem>
            )} />
            <FormField control={control} name="anonymous" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Anonymous Mode</FormLabel></FormItem>
            )} />
            <FormField control={control} name="targetType" render={({ field }) => (
              <FormItem><FormLabel>Feedback Target</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="general">General</SelectItem><SelectItem value="event">Event</SelectItem><SelectItem value="faculty">Faculty</SelectItem><SelectItem value="course">Course</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} /></>
          )}

          {/* search bar fields */}
          {type === 'search-bar' && (
            <><FormField control={control} name="placeholder" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Placeholder Text</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
            )} />
            <FormField control={control} name="searchTarget" render={({ field }) => (
              <FormItem><FormLabel>Search Target</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="all">All Content</SelectItem><SelectItem value="notices">Notices</SelectItem><SelectItem value="posts">Blog Posts</SelectItem><SelectItem value="events">Events</SelectItem><SelectItem value="courses">Courses</SelectItem><SelectItem value="faculty">Faculty</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="style" render={({ field }) => (
              <FormItem><FormLabel>Bar Style</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="bordered">Bordered</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="hero">Hero (Large)</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="width" render={({ field }) => (
              <FormItem><FormLabel>Width</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="medium">Medium</SelectItem><SelectItem value="large">Large</SelectItem><SelectItem value="full">Full Width</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="alignment" render={({ field }) => (
              <FormItem><FormLabel>Alignment</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent><SelectItem value="left">Left</SelectItem><SelectItem value="center">Center</SelectItem><SelectItem value="right">Right</SelectItem></SelectContent>
                </Select>
              </FormItem>
            )} />
            <FormField control={control} name="showResults" render={({ field }) => (
              <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Inline Results</FormLabel></FormItem>
            )} />
            <FormField control={control} name="redirectTo" render={({ field }) => (
              <FormItem><FormLabel>Redirect URL (instead of inline)</FormLabel><FormControl><Input {...field} value={field.value || ''} placeholder="/search" /></FormControl></FormItem>
            )} /></>
          )}
        </>
      )}

      {/* ── BATCH 3 MEDIA BLOCKS ───────────────────────────────────────── */}
      {['image-gallery', 'imagegallery'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Gallery Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="layout" render={({ field }) => (
            <FormItem><FormLabel>Layout</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="grid">Grid</SelectItem><SelectItem value="masonry">Masonry</SelectItem><SelectItem value="justified">Justified</SelectItem><SelectItem value="carousel">Carousel</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="columns" render={({ field }) => (
            <FormItem><FormLabel>Columns (Grid)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="hoverEffect" render={({ field }) => (
            <FormItem><FormLabel>Hover Effect</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="none">None</SelectItem><SelectItem value="zoom">Zoom</SelectItem><SelectItem value="overlay">Overlay</SelectItem><SelectItem value="blur">Blur</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="lightbox" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Enable Lightbox</FormLabel></FormItem>
          )} />
          {renderListEditor('items', 'Gallery Items', (i) => (
            <>
              <FormField control={control} name={`items.${i}.imageUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Gallery Item" folder="gallery" /></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.category`} render={({ field }) => (
                <FormItem><FormLabel>Category (for filters)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { imageUrl: '', title: '', category: '' })}
        </>
      )}

      {['video-player', 'videoplayer'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Video Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="videoUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Video URL</FormLabel><FormControl><Input {...field} value={field.value || ''} placeholder="Direct MP4, YouTube, or Vimeo URL" /></FormControl></FormItem>
          )} />
          <FormField control={control} name="videoType" render={({ field }) => (
            <FormItem><FormLabel>Video Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="youtube">YouTube</SelectItem><SelectItem value="vimeo">Vimeo</SelectItem><SelectItem value="direct">Direct File (MP4)</SelectItem><SelectItem value="hls">HLS Stream</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="aspectRatio" render={({ field }) => (
            <FormItem><FormLabel>Aspect Ratio</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="16:9">16:9 (Standard)</SelectItem><SelectItem value="4:3">4:3 (Classic)</SelectItem><SelectItem value="1:1">1:1 (Square)</SelectItem><SelectItem value="21:9">21:9 (Ultrawide)</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="posterImage" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Poster/Thumbnail Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Poster" folder="videos" /></FormItem>
          )} />
          <div className="flex gap-4 col-span-2">
            <FormField control={control} name="autoplay" render={({ field }) => (
              <FormItem className="flex items-center gap-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Autoplay</FormLabel></FormItem>
            )} />
            <FormField control={control} name="muted" render={({ field }) => (
              <FormItem className="flex items-center gap-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Muted</FormLabel></FormItem>
            )} />
            <FormField control={control} name="loop" render={({ field }) => (
              <FormItem className="flex items-center gap-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Loop</FormLabel></FormItem>
            )} />
          </div>
        </>
      )}

      {['audio-player', 'audioplayer'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Audio Playlist Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Player Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="card">Card</SelectItem><SelectItem value="minimal">Minimal Bar</SelectItem><SelectItem value="waveform">Waveform Visualizer</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="accentColor" render={({ field }) => (
            <FormItem><FormLabel>Accent Color</FormLabel><FormControl><Input type="color" {...field} className="h-10" /></FormControl></FormItem>
          )} />
          {renderListEditor('tracks', 'Audio Tracks', (i) => (
            <>
              <FormField control={control} name={`tracks.${i}.title`} render={({ field }) => (
                <FormItem><FormLabel>Track Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`tracks.${i}.artist`} render={({ field }) => (
                <FormItem><FormLabel>Artist</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`tracks.${i}.audioUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Audio URL (MP3/WAV)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`tracks.${i}.coverImage`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Cover Image</FormLabel><AdminImageUploadField value={field.value} onChange={field.onChange} previewAlt="Cover" folder="audio" /></FormItem>
              )} />
            </>
          ), { title: '', artist: '', audioUrl: '', coverImage: '' })}
        </>
      )}

      {['pdf-viewer', 'pdfviewer'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Viewer Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="pdfUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>PDF URL</FormLabel><FormControl><Input {...field} value={field.value || ''} placeholder="URL to PDF file" /></FormControl></FormItem>
          )} />
          <FormField control={control} name="height" render={({ field }) => (
            <FormItem><FormLabel>Height</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="sm">Small (400px)</SelectItem><SelectItem value="md">Medium (600px)</SelectItem><SelectItem value="lg">Large (800px)</SelectItem><SelectItem value="full">Full Page View</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="showDownloadButton" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Download Button</FormLabel></FormItem>
          )} />
        </>
      )}

      {['file-download', 'filedownload'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Section Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Display Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="list">List</SelectItem><SelectItem value="cards">Cards Grid</SelectItem><SelectItem value="table">Table View</SelectItem></SelectContent></Select></FormItem>
          )} />
          {renderListEditor('items', 'Files for Download', (i) => (
            <>
              <FormField control={control} name={`items.${i}.fileName`} render={({ field }) => (
                <FormItem><FormLabel>File Name</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.fileUrl`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>File URL</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.fileType`} render={({ field }) => (
                <FormItem><FormLabel>Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="PDF">PDF</SelectItem><SelectItem value="DOC">Document</SelectItem><SelectItem value="XLS">Spreadsheet</SelectItem><SelectItem value="ZIP">Archive</SelectItem><SelectItem value="IMG">Image</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select></FormItem>
              )} />
              <FormField control={control} name={`items.${i}.fileSize`} render={({ field }) => (
                <FormItem><FormLabel>Size (e.g. 2.4 MB)</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { fileName: '', fileUrl: '', fileType: 'PDF', fileSize: '' })}
        </>
      )}

      {['embedded-map', 'embeddedmap'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Map Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="embedUrl" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Google Maps Embed URL</FormLabel><FormControl><Textarea {...field} rows={3} placeholder="Paste the src URL from the Google Maps <iframe> code" /></FormControl></FormItem>
          )} />
          <FormField control={control} name="height" render={({ field }) => (
            <FormItem><FormLabel>Height</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="sm">Small</SelectItem><SelectItem value="md">Medium</SelectItem><SelectItem value="lg">Large</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="showContactPanel" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Info Panel</FormLabel></FormItem>
          )} />
          {watch('showContactPanel') && (
            <div className="col-span-2 p-4 bg-muted/30 rounded-xl space-y-4">
               <FormField control={control} name="contactInfo.address" render={({ field }) => (
                <FormItem><FormLabel>Address</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name="contactInfo.phone" render={({ field }) => (
                <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </div>
          )}
        </>
      )}

      {/* ── BATCH 3 INTERACTIVE BLOCKS ──────────────────────────────────── */}
      {['polls', 'poll'].includes(type) && (
        <>
          <FormField control={control} name="question" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Poll Question</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="showResults" render={({ field }) => (
            <FormItem><FormLabel>Show Results</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="always">Always</SelectItem><SelectItem value="after-vote">After Vote</SelectItem><SelectItem value="never">Hide Results</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="allowMultiple" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Allow Multiple Choice</FormLabel></FormItem>
          )} />
          {renderListEditor('options', 'Poll Options', (i) => (
            <>
              <FormField control={control} name={`options.${i}.label`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Option Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
            </>
          ), { label: '' })}
        </>
      )}

      {type === 'quiz' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Quiz Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="passingScore" render={({ field }) => (
            <FormItem><FormLabel>Passing Score (%)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="timeLimit" render={({ field }) => (
            <FormItem><FormLabel>Time Limit (minutes, 0 = unlimited)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl></FormItem>
          )} />
          {renderListEditor('questions', 'Quiz Questions', (i) => (
            <>
              <FormField control={control} name={`questions.${i}.question`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Question</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`questions.${i}.explanation`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Explanation (shown after answer)</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
              )} />
              {/* Note: Options and Correct Answers would normally need nested list editors, 
                  but for simplicity we use a tag-style input or comma-separated string in this view */}
               <FormField control={control} name={`questions.${i}.options`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Options (comma separated)</FormLabel><FormControl><AdminTagInput value={field.value || []} onChange={field.onChange} placeholder="Option 1, Option 2..." /></FormControl></FormItem>
              )} />
              <FormField control={control} name={`questions.${i}.correctAnswer`} render={({ field }) => (
                <FormItem className="col-span-2"><FormLabel>Correct Answer(s)</FormLabel><FormControl><AdminTagInput value={field.value || []} onChange={field.onChange} placeholder="Exact labels of correct options" /></FormControl></FormItem>
              )} />
            </>
          ), { question: '', type: 'single', options: [], correctAnswer: [], explanation: '' })}
        </>
      )}

      {type === 'calculator' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Calculator Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="calculatorType" render={({ field }) => (
            <FormItem><FormLabel>Calculator Type</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="basic">Basic Math</SelectItem><SelectItem value="percentage">Percentage</SelectItem><SelectItem value="cgpa">CGPA/Grades</SelectItem><SelectItem value="emi">Loan/EMI</SelectItem><SelectItem value="custom">Custom Formula</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="resultLabel" render={({ field }) => (
            <FormItem><FormLabel>Result Label</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
        </>
      )}

      {type === 'calendar' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Calendar Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="defaultView" render={({ field }) => (
            <FormItem><FormLabel>Default View</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="month">Month</SelectItem><SelectItem value="week">Week</SelectItem><SelectItem value="agenda">Agenda</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="dataSource" render={({ field }) => (
            <FormItem><FormLabel>Data Source</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="static">Manual Entry</SelectItem><SelectItem value="firebase">Firebase Collection</SelectItem></SelectContent></Select></FormItem>
          )} />
          {watch('dataSource') === 'static' ? (
            renderListEditor('staticEvents', 'Calendar Events', (i) => (
              <>
                <FormField control={control} name={`staticEvents.${i}.title`} render={({ field }) => (
                  <FormItem className="col-span-2"><FormLabel>Event Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
                )} />
                <FormField control={control} name={`staticEvents.${i}.date`} render={({ field }) => (
                  <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl></FormItem>
                )} />
              </>
            ), { title: '', date: '', color: '#3b82f6' })
          ) : (
            <FormField control={control} name="firebaseCollection" render={({ field }) => (
              <FormItem className="col-span-2"><FormLabel>Firebase Collection Name</FormLabel><FormControl><Input {...field} value={field.value || 'events'} /></FormControl></FormItem>
            )} />
          )}
        </>
      )}

      {type === 'timetable' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Timetable Title</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <div className="col-span-2 p-6 border rounded-2xl bg-amber-50/20 text-center">
            <p className="text-sm font-medium text-amber-800">Advanced Timetable Grid Editor</p>
            <p className="text-xs text-muted-foreground mt-1">To configure individual classes, please use the standard data entry tabs in the dashboard, or edit the JSON values in the database for high-precision control.</p>
          </div>
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Display Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="grid">Full Grid</SelectItem><SelectItem value="card">Cards View</SelectItem><SelectItem value="compact">Compact List</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="highlightToday" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Highlight Current Day</FormLabel></FormItem>
          )} />
        </>
      )}

      {['search-system', 'searchsystem'].includes(type) && (
        <>
          <FormField control={control} name="placeholder" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Placeholder Text</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Search Bar Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="bar">Standard Bar</SelectItem><SelectItem value="hero">Hero (Large)</SelectItem><SelectItem value="minimal">Minimal</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="resultsLayout" render={({ field }) => (
            <FormItem><FormLabel>Results Layout</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="list">List View</SelectItem><SelectItem value="cards">Cards Grid</SelectItem><SelectItem value="grouped">Grouped by Category</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="showFilters" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Category Filters</FormLabel></FormItem>
          )} />
        </>
      )}

      {/* ── BATCH 3 AUTHENTICATION BLOCKS ───────────────────────────────── */}
      {type === 'login' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Form Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Login Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="card">Centered Card</SelectItem><SelectItem value="split">Split Screen</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="full-page">Full Page</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="redirectAfterLogin" render={({ field }) => (
            <FormItem><FormLabel>Redirect After Login</FormLabel><FormControl><Input {...field} value={field.value || '/'} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="submitLabel" render={({ field }) => (
            <FormItem><FormLabel>Submit Button Text</FormLabel><FormControl><Input {...field} value={field.value || 'Sign In'} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="showRegisterLink" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Show Register Link</FormLabel></FormItem>
          )} />
        </>
      )}

      {type === 'register' && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Form Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="defaultRole" render={({ field }) => (
            <FormItem><FormLabel>Default User Role</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="student">Student</SelectItem><SelectItem value="teacher">Teacher</SelectItem><SelectItem value="user">General User</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="redirectAfterRegister" render={({ field }) => (
            <FormItem><FormLabel>Redirect After Success</FormLabel><FormControl><Input {...field} value={field.value || '/'} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="requireEmailVerification" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Require Email Verification</FormLabel></FormItem>
          )} />
        </>
      )}

      {['forgot-password', 'forgotpassword'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="successMessage" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Success Message</FormLabel><FormControl><Textarea {...field} rows={2} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="submitLabel" render={({ field }) => (
            <FormItem><FormLabel>Button Label</FormLabel><FormControl><Input {...field} value={field.value || 'Send Reset Link'} /></FormControl></FormItem>
          )} />
        </>
      )}

      {['otp-verification', 'otpverification'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="otpLength" render={({ field }) => (
            <FormItem><FormLabel>OTP Digits</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="resendDelay" render={({ field }) => (
            <FormItem><FormLabel>Resend Delay (seconds)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl></FormItem>
          )} />
        </>
      )}

      {['profile-management', 'profilemanagement'].includes(type) && (
        <>
          <FormField control={control} name="title" render={({ field }) => (
            <FormItem className="col-span-2"><FormLabel>Heading</FormLabel><FormControl><Input {...field} value={field.value || ''} /></FormControl></FormItem>
          )} />
          <FormField control={control} name="style" render={({ field }) => (
            <FormItem><FormLabel>Layout Style</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="tabs">Tabs</SelectItem><SelectItem value="accordion">Accordion</SelectItem><SelectItem value="single-page">Single Long Page</SelectItem></SelectContent></Select></FormItem>
          )} />
          <FormField control={control} name="allowPhotoUpload" render={({ field }) => (
            <FormItem className="flex items-center gap-3 pt-2"><Switch checked={!!field.value} onCheckedChange={field.onChange} /><FormLabel className="!mt-0">Allow Profile Photo Upload</FormLabel></FormItem>
          )} />
        </>
      )}

      {/* ── COMMON BLOCK BACKGROUND & TYPOGRAPHY STYLE OVERRIDES ── */}
      <div className="col-span-2 mt-8 pt-8 border-t border-border/80 space-y-6">
        <div className="flex items-center gap-2 text-lg font-black uppercase tracking-tight text-primary">
          <Layers className="w-5 h-5" /> Block Background & Typography Customizer
        </div>
        <p className="text-xs text-muted-foreground">
          Override defaults to style this block. Choose custom backgrounds (solid colors, images, videos, or GIFs), set custom text colors, adjust readability overlay opacity, and configure inner spacing.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-5 rounded-2xl border bg-muted/20">
          <FormField control={control} name="customBgType" render={({ field }) => (
            <FormItem>
              <FormLabel>Background Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="none">Theme Default (None)</SelectItem>
                  <SelectItem value="secondary">Theme Secondary (Muted)</SelectItem>
                  <SelectItem value="accent">Theme Accent (Dark/Contrast)</SelectItem>
                  <SelectItem value="color">Solid Color</SelectItem>
                  <SelectItem value="image">Image Background</SelectItem>
                  <SelectItem value="video">Video Background</SelectItem>
                  <SelectItem value="gif">GIF Background</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          {/* Spacing (Padding) */}
          <FormField control={control} name="customPadding" render={({ field }) => (
            <FormItem>
              <FormLabel>Block Inner Spacing (Padding)</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value || 'none'}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="none">None (Default)</SelectItem>
                  <SelectItem value="sm">Small (py-6 px-4)</SelectItem>
                  <SelectItem value="md">Medium (py-12 px-6)</SelectItem>
                  <SelectItem value="lg">Large (py-20 px-8)</SelectItem>
                  <SelectItem value="xl">Extra Large (py-32 px-12)</SelectItem>
                </SelectContent>
              </Select>
            </FormItem>
          )} />

          {/* Conditional field for Background Value */}
          {watch('customBgType') === 'color' && (
            <FormField control={control} name="customBgValue" render={({ field }) => (
              <FormItem className="col-span-1">
                <FormLabel>Background Color Hex/RGB</FormLabel>
                <div className="flex gap-2">
                  <FormControl>
                    <Input {...field} value={field.value || ''} placeholder="e.g. #1e3a8a or rgba(0,0,0,0.5)" />
                  </FormControl>
                  <Input 
                    type="color" 
                    className="w-12 h-10 p-1 cursor-pointer border rounded-md" 
                    value={field.value?.startsWith('#') && (field.value.length === 7 || field.value.length === 4) ? field.value : '#ffffff'} 
                    onChange={(e) => field.onChange(e.target.value)} 
                  />
                </div>
              </FormItem>
            )} />
          )}

          {['image', 'video', 'gif'].includes(watch('customBgType') || 'none') && (
            <FormField control={control} name="customBgValue" render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel className="capitalize">{watch('customBgType')} File / URL</FormLabel>
                <FormControl>
                  <AdminImageUploadField 
                    value={field.value || ''} 
                    onChange={field.onChange} 
                    previewAlt="Custom Background Media" 
                    folder="custom-backgrounds" 
                  />
                </FormControl>
              </FormItem>
            )} />
          )}

          {/* Background Overlay Opacity (only shown if a background is set) */}
          {(watch('customBgType') || 'none') !== 'none' && (
            <FormField control={control} name="customBgOverlay" render={({ field }) => (
              <FormItem>
                <FormLabel>Overlay Opacity (%)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    min={0} 
                    max={100} 
                    {...field} 
                    onChange={e => field.onChange(e.target.value === '' ? 0 : Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} 
                    value={field.value ?? 0} 
                  />
                </FormControl>
              </FormItem>
            )} />
          )}

          {/* Custom Text Color */}
          <FormField control={control} name="customTextColor" render={({ field }) => (
            <FormItem>
              <FormLabel>Custom Text Color Hex</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input {...field} value={field.value || ''} placeholder="e.g. #ffffff or #111827" />
                </FormControl>
                <Input 
                  type="color" 
                  className="w-12 h-10 p-1 cursor-pointer border rounded-md" 
                  value={field.value?.startsWith('#') && (field.value.length === 7 || field.value.length === 4) ? field.value : '#000000'} 
                  onChange={(e) => field.onChange(e.target.value)} 
                />
              </div>
            </FormItem>
          )} />
        </div>
      </div>
    </>
  );
}

