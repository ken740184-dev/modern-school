'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { getBlocksAdmin, deleteBlock, addBlock, reorderBlocks, updateBlock, type Block } from '@/firebase/services/blocks';
import { updatePage, type Page } from '@/firebase/services/pages';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, GripVertical, Edit, Trash2, Image as ImageIcon, Pilcrow, Type, Film, Newspaper, MessageSquareQuote, HelpCircle, History, Activity, Zap, Users, PlayCircle, MapPin, Layout, Grid as GridIcon, Columns as ColumnsIcon, Bookmark, List, ChevronRight, Layers, Code2, Split, Search, Lock, Plus, FileText, Music, Map as MapIcon, CheckSquare, Calculator, Calendar as CalendarIcon, Clock, GraduationCap, Palette, ImagePlus } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { AdminImageUploadField } from './admin-image-upload-field';
import { BlockEditorDialog } from './BlockEditorDialog';


const heroBlockSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subtitle: z.string().optional(),
  imageurl: z.string().url('A valid image URL is required'),
  primaryCtaLabel: z.string().optional(),
  primaryCtaUrl: z.string().optional(),
  secondaryCtaLabel: z.string().optional(),
  secondaryCtaUrl: z.string().optional(),
});

const textBlockSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
});

const imageBlockSchema = z.object({
    imageUrl: z.string().url('A valid image URL is required'),
    alt: z.string().min(1, 'Alt text is required'),
    height: z.string().default('60vh'),
});

const pageFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
});

type PageFormValues = z.infer<typeof pageFormSchema>;

function SortableBlockItem({ block, onEdit, onDelete, onToggleVisibility }: { block: Block, onEdit: () => void, onDelete: () => void, onToggleVisibility: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const getBlockPreview = () => {
    switch (block.type) {
        case 'hero':
            return <><Film className="h-4 w-4 mr-2 text-muted-foreground" /> Hero: {block.data.title}</>;
        case 'text':
            return <><Pilcrow className="h-4 w-4 mr-2 text-muted-foreground" /> Text: "{block.data.content?.substring(0, 30)}..."</>;
        case 'image':
            return <><ImageIcon className="h-4 w-4 mr-2 text-muted-foreground" /> Image: {block.data.alt}</>;
        case 'customHtml': return <><Code2 className="h-4 w-4 mr-2 text-muted-foreground" /> Custom HTML: {block.data.title}</>;
        case 'custom-html': return <><Code2 className="h-4 w-4 mr-2 text-muted-foreground" /> Custom HTML: {block.data.title}</>;
        case 'announcements': return <><Newspaper className="h-4 w-4 mr-2 text-muted-foreground" /> Announcements: {block.data.title}</>;
        case 'testimonials': return <><MessageSquareQuote className="h-4 w-4 mr-2 text-muted-foreground" /> Testimonials: {block.data.title}</>;
        case 'faq': return <><HelpCircle className="h-4 w-4 mr-2 text-muted-foreground" /> FAQ: {block.data.title}</>;
        case 'timeline': return <><History className="h-4 w-4 mr-2 text-muted-foreground" /> Timeline: {block.data.title}</>;
        case 'stats-expanded': return <><Activity className="h-4 w-4 mr-2 text-muted-foreground" /> Stats: {block.data.title}</>;
        case 'cta-banner': return <><Zap className="h-4 w-4 mr-2 text-muted-foreground" /> CTA Banner: {block.data.heading}</>;
        case 'team-showcase': return <><Users className="h-4 w-4 mr-2 text-muted-foreground" /> Team: {block.data.title}</>;
        case 'video-embed': return <><PlayCircle className="h-4 w-4 mr-2 text-muted-foreground" /> Video: {block.data.title}</>;
        case 'map-location': return <><MapPin className="h-4 w-4 mr-2 text-muted-foreground" /> Map: {block.data.title}</>;
        case 'container': return <><Layers className="h-4 w-4 mr-2 text-muted-foreground" /> Container ({block.data.childBlocks?.length || 0} blocks)</>;
        case 'grid': return <><GridIcon className="h-4 w-4 mr-2 text-muted-foreground" /> Grid ({block.data.columns} cols)</>;
        case 'columns': return <><ColumnsIcon className="h-4 w-4 mr-2 text-muted-foreground" /> Columns (Split)</>;
        case 'image-gallery': return <><ImagePlus className="h-4 w-4 mr-2 text-muted-foreground" /> Image Gallery: {block.data.title}</>;
        case 'video-player': return <><PlayCircle className="h-4 w-4 mr-2 text-muted-foreground" /> Video Player: {block.data.title}</>;
        case 'audio-player': return <><Music className="h-4 w-4 mr-2 text-muted-foreground" /> Audio Player: {block.data.title}</>;
        case 'pdf-viewer': return <><FileText className="h-4 w-4 mr-2 text-muted-foreground" /> PDF Viewer: {block.data.title}</>;
        case 'file-download': return <><List className="h-4 w-4 mr-2 text-muted-foreground" /> Downloads: {block.data.title}</>;
        case 'embedded-map': return <><MapIcon className="h-4 w-4 mr-2 text-muted-foreground" /> Map: {block.data.title}</>;
        case 'polls': return <><Activity className="h-4 w-4 mr-2 text-muted-foreground" /> Poll: {block.data.question}</>;
        case 'quiz': return <><GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" /> Quiz: {block.data.title}</>;
        case 'calculator': return <><Calculator className="h-4 w-4 mr-2 text-muted-foreground" /> Calculator: {block.data.title}</>;
        case 'calendar': return <><CalendarIcon className="h-4 w-4 mr-2 text-muted-foreground" /> Calendar: {block.data.title}</>;
        case 'timetable': return <><Clock className="h-4 w-4 mr-2 text-muted-foreground" /> Timetable: {block.data.title}</>;
        case 'search-system': return <><Search className="h-4 w-4 mr-2 text-muted-foreground" /> Search System</>;
        case 'login': return <><Lock className="h-4 w-4 mr-2 text-muted-foreground" /> Login Form</>;
        case 'register': return <><Users className="h-4 w-4 mr-2 text-muted-foreground" /> Register Form</>;
        case 'profile-management': return <><Users className="h-4 w-4 mr-2 text-muted-foreground" /> Profile Management</>;
        default: return <><Bookmark className="h-4 w-4 mr-2 text-muted-foreground" /> {block.type}</>;
    }
  }

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 rounded-lg border bg-background p-2 shadow-sm">
      <div {...attributes} {...listeners} className="cursor-grab p-1">
        <GripVertical className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="flex-grow text-sm truncate">{getBlockPreview()}</div>
      <div className="flex items-center">
        <Switch checked={block.visible} onCheckedChange={onToggleVisibility} />
        <Button variant="ghost" size="icon" onClick={onEdit}><Edit className="h-4 w-4" /></Button>
        <Button variant="ghost" size="icon" onClick={onDelete}><Trash2 className="h-4 w-4 text-destructive" /></Button>
      </div>
    </div>
  );
}



export function AdminPageEditor({ page, open, onOpenChange, onUpdate }: { page: Page; open: boolean; onOpenChange: (open: boolean) => void; onUpdate: () => void }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [editingBlock, setEditingBlock] = useState<Block | null>(null);
  const [deleteBlockConfirm, setDeleteBlockConfirm] = useState<Block | null>(null);
  const { toast } = useToast();
  
  const pageDetailsForm = useForm<PageFormValues>({
    resolver: zodResolver(pageFormSchema),
  });

  const fetchBlocks = async () => {
    setIsLoading(true);
    const blocksData = await getBlocksAdmin(page.id);
    setBlocks(blocksData);
    setIsLoading(false);
  };
  
  useEffect(() => {
    if (open) {
      pageDetailsForm.reset({
        title: page.title,
        slug: page.slug,
        description: page.description,
      });
      fetchBlocks();
    }
  }, [page, open, pageDetailsForm]);

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
        const oldIndex = blocks.findIndex((b) => b.id === active.id);
        const newIndex = blocks.findIndex((b) => b.id === over.id);
        const newBlockOrder = arrayMove(blocks, oldIndex, newIndex);
        setBlocks(newBlockOrder); // Optimistic update
        
        const reorderPayload = newBlockOrder.map((block, index) => ({ id: block.id, order_position: index }));
        try {
            await reorderBlocks(reorderPayload);
            toast({ title: 'Success', description: 'Block order saved.' });
        } catch (e) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to save block order.' });
            setBlocks(blocks); // Revert on failure
        }
    }
  };

  const handleAddBlock = async (type: Block['type']) => {
    const newOrder = blocks.length;
    let defaultData: any;
    switch(type) {
        case 'hero': defaultData = { title: 'New Hero Section', subtitle: 'A stunning hero section to grab attention', backgroundType: 'image', backgroundValue: 'https://picsum.photos/seed/1/1200/800', layout: 'centered', buttons: [] }; break;
        case 'text': defaultData = { content: '## New Text Block\n\nStart writing your content here. **Markdown** is supported!' }; break;
        case 'image': defaultData = { src: `https://picsum.photos/seed/${Math.random()}/1200/400`, alt: 'Placeholder image', width: 'large', alignment: 'center' }; break;
        case 'announcements': defaultData = { title: 'Announcements', announcements: [] }; break;
        case 'testimonials': defaultData = { title: 'What Our Community Says', subtitle: 'Real stories from our students', items: [] }; break;
        case 'faq': defaultData = { title: 'Frequently Asked Questions', items: [] }; break;
        case 'timeline': defaultData = { title: 'Journey of Excellence', items: [] }; break;
        case 'stats-expanded': defaultData = { title: 'Numbers that Define Us', items: [] }; break;
        case 'cta-banner': defaultData = { heading: 'Ready to Shape Your Future?', subtext: '', btns: [{label: 'Apply Now', link: '/admissions', variant: 'primary'}] }; break;
        case 'team-showcase': defaultData = { title: 'Meet Our Visionaries', items: [] }; break;
        case 'video-embed': defaultData = { title: 'Experience Our Campus', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', thumbnailUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200' }; break;
        case 'map-location': defaultData = { title: 'Find Us Here', address: '123 Academic Way', embedUrl: '' }; break;
        case 'customHtml': defaultData = { title: 'Custom Code', htmlContent: '<div class="p-4 bg-primary/10 rounded-xl">Your custom HTML here</div>', sandboxed: false, wrapInContainer: true }; break;
        case 'container': defaultData = { childBlocks: [] }; break;
        case 'grid': defaultData = { columns: 3, childBlocks: [] }; break;
        case 'columns': defaultData = { leftBlocks: [], rightBlocks: [] }; break;
        case 'image-gallery': defaultData = { title: 'Photo Gallery', layout: 'grid', columns: 3, items: [] }; break;
        case 'video-player': defaultData = { title: 'Watch Video', videoType: 'youtube', videoUrl: '' }; break;
        case 'audio-player': defaultData = { title: 'Audio Library', tracks: [] }; break;
        case 'pdf-viewer': defaultData = { title: 'Document Viewer', pdfUrl: '' }; break;
        case 'file-download': defaultData = { title: 'Resource Downloads', items: [] }; break;
        case 'embedded-map': defaultData = { title: 'Location Map', embedUrl: '' }; break;
        case 'polls': defaultData = { question: 'What is your favorite feature?', options: [{label: 'Modular Blocks', color: '#3b82f6'}, {label: 'Dynamic Data', color: '#10b981'}] }; break;
        case 'quiz': defaultData = { title: 'Knowledge Check', questions: [] }; break;
        case 'calculator': defaultData = { title: 'Fee Calculator', calculatorType: 'basic' }; break;
        case 'calendar': defaultData = { title: 'Events Calendar', dataSource: 'static', staticEvents: [] }; break;
        case 'timetable': defaultData = { title: 'Weekly Schedule', days: ['Mon','Tue','Wed','Thu','Fri'], periods: [], cells: [] }; break;
        case 'search-system': defaultData = { placeholder: 'Search something...', searchTargets: ['all'] }; break;
        case 'login': defaultData = { title: 'Sign In', loginMethods: ['email-password'] }; break;
        case 'register': defaultData = { title: 'Create Account', defaultRole: 'user' }; break;
        case 'profile-management': defaultData = { title: 'My Account Settings' }; break;
        default: return;
    }
    
    try {
        await addBlock({ page_id: page.id, type, order_position: newOrder, visible: true, data: defaultData });
        toast({ title: 'Success', description: `Added new ${type} block.` });
        fetchBlocks();
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to add block.' });
    }
  };

  const handleBlockUpdate = async (data: any) => {
    if (!editingBlock) return;
    try {
        await updateBlock(editingBlock.id, { data });
        toast({ title: "Block saved!" });
        fetchBlocks();
        setEditingBlock(null);
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save block.' });
    }
  }

  const handleToggleBlockVisibility = async (block: Block) => {
      const newBlocks = blocks.map(b => b.id === block.id ? {...b, visible: !b.visible} : b);
      setBlocks(newBlocks); // Optimistic
      try {
        await updateBlock(block.id, { visible: !block.visible });
        toast({ title: 'Success', description: `Block is now ${!block.visible ? 'visible' : 'hidden'}.` });
      } catch (e) {
         toast({ variant: 'destructive', title: 'Error', description: 'Failed to update visibility.' });
         setBlocks(blocks); // Revert
      }
  };

  const handleDeleteBlock = async () => {
    if (!deleteBlockConfirm) return;
    try {
        await deleteBlock(deleteBlockConfirm.id);
        toast({title: "Block deleted"});
        setDeleteBlockConfirm(null);
        fetchBlocks();
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to delete block.' });
    }
  }

  const onSubmitPageDetails = async (values: PageFormValues) => {
    setIsSubmitting(true);
    try {
        await updatePage(page.id, values);
        toast({ title: 'Success', description: 'Page details saved successfully.' });
        onUpdate();
        onOpenChange(false);
    } catch(e) {
         toast({ variant: 'destructive', title: 'Error', description: 'Failed to save page details.' });
    }
    setIsSubmitting(false);
  };
  
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Editing Page: {page.title}</DialogTitle>
        </DialogHeader>
        
        <div className="flex-grow overflow-y-auto pr-4 -mr-6 pl-1 py-4">
            <Form {...pageDetailsForm}>
                <form id="page-details-form" onSubmit={pageDetailsForm.handleSubmit(onSubmitPageDetails)} className="space-y-4">
                    <FormField control={pageDetailsForm.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Page Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={pageDetailsForm.control} name="slug" render={({ field }) => (
                    <FormItem><FormLabel>Slug</FormLabel><FormControl><Input {...field} disabled={page.slug === 'home'} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={pageDetailsForm.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>SEO Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </form>
            </Form>
            
            <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Page Blocks</h3>
                {isLoading ? (
                    <div className="flex flex-grow items-center justify-center h-32"><Loader2 className="h-8 w-8 animate-spin" /></div>
                ) : (
                    <div className="mt-2 space-y-2 p-2 border rounded-md bg-muted/50 min-h-[100px]">
                         <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                            <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                            {blocks.map((block) => (
                                <SortableBlockItem 
                                    key={block.id} 
                                    block={block} 
                                    onEdit={() => setEditingBlock(block)} 
                                    onDelete={() => setDeleteBlockConfirm(block)}
                                    onToggleVisibility={() => handleToggleBlockVisibility(block)}
                                />
                            ))}
                            </SortableContext>
                        </DndContext>
                        {blocks.length === 0 && <p className="text-center text-sm text-muted-foreground py-4">This page has no content blocks yet.</p>}
                    </div>
                )}
            </div>

            <div className="mt-6">
                <h3 className="text-lg font-medium mb-4 pb-2 border-b">Add New Block</h3>
                
                <div className="space-y-6">
                  {/* Basic Blocks */}
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Core Blocks</h4>
                    <div className="flex gap-2 flex-wrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('hero')}><Film className="h-4 w-4 mr-2" />Hero</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('text')}><Pilcrow className="h-4 w-4 mr-2" />Text</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('image')}><ImageIcon className="h-4 w-4 mr-2" />Image</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('announcements')}><Newspaper className="h-4 w-4 mr-2" />Announcements</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('testimonials')}><MessageSquareQuote className="h-4 w-4 mr-2" />Testimonials</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('faq')}><HelpCircle className="h-4 w-4 mr-2" />FAQ</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('timeline')}><History className="h-4 w-4 mr-2" />Timeline</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('stats-expanded')}><Activity className="h-4 w-4 mr-2" />Stats</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('cta-banner')}><Zap className="h-4 w-4 mr-2" />CTA</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('team-showcase')}><Users className="h-4 w-4 mr-2" />Team</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('video-embed')}><PlayCircle className="h-4 w-4 mr-2" />Video</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('map-location')}><MapPin className="h-4 w-4 mr-2" />Map</Button>
                    </div>
                  </div>

                  {/* Media & Layout */}
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Media & Layout</h4>
                    <div className="flex gap-2 flex-wrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('image-gallery')}><ImagePlus className="h-4 w-4 mr-2" />Gallery</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('video-player')}><PlayCircle className="h-4 w-4 mr-2" />Player</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('audio-player')}><Music className="h-4 w-4 mr-2" />Audio</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('pdf-viewer')}><FileText className="h-4 w-4 mr-2" />PDF</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('file-download')}><List className="h-4 w-4 mr-2" />Downloads</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('embedded-map')}><MapIcon className="h-4 w-4 mr-2" />Map Pin</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('container')}><Layers className="h-4 w-4 mr-2" />Container</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('grid')}><GridIcon className="h-4 w-4 mr-2" />Grid</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('columns')}><ColumnsIcon className="h-4 w-4 mr-2" />Columns</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('customHtml')}><Code2 className="h-4 w-4 mr-2" />Custom HTML</Button>
                    </div>
                  </div>

                  {/* Interactive & Functional */}
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Interactive & Data</h4>
                    <div className="flex gap-2 flex-wrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('polls')}><Activity className="h-4 w-4 mr-2" />Polls</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('quiz')}><GraduationCap className="h-4 w-4 mr-2" />Quiz</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('calculator')}><Calculator className="h-4 w-4 mr-2" />Calculator</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('calendar')}><CalendarIcon className="h-4 w-4 mr-2" />Calendar</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('timetable')}><Clock className="h-4 w-4 mr-2" />Timetable</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('search-system')}><Search className="h-4 w-4 mr-2" />Search</Button>
                    </div>
                  </div>

                  {/* Auth Blocks */}
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Authentication</h4>
                    <div className="flex gap-2 flex-wrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('login')}><Lock className="h-4 w-4 mr-2" />Login</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('register')}><Users className="h-4 w-4 mr-2" />Register</Button>
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddBlock('profile-management')}><Users className="h-4 w-4 mr-2" />Profile</Button>
                    </div>
                  </div>
                </div>
            </div>
        </div>
        <DialogFooter className="pt-4 border-t mt-auto">
            <DialogClose asChild><Button type="button" variant="ghost">Cancel</Button></DialogClose>
            <Button type="submit" form="page-details-form" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
        </DialogFooter>

        {editingBlock && (
            <BlockEditorDialog 
                block={editingBlock} 
                open={!!editingBlock} 
                onOpenChange={(isOpen) => !isOpen && setEditingBlock(null)}
                onUpdate={handleBlockUpdate}
            />
        )}
        <AlertDialog open={!!deleteBlockConfirm} onOpenChange={(isOpen) => !isOpen && setDeleteBlockConfirm(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently delete this content block.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteBlock} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}

