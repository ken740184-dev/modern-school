'use client';

import { useState, useEffect } from 'react';
import { getPosts, addPost, updatePost, deletePost, type Post } from '@/firebase/services/posts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter as DFoot, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Edit, Loader2, Plus, Trash2, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

const EMPTY: Omit<Post,'id'> = { title:'', slug:'', excerpt:'', body:'', coverImage:'', category:'', authorName:'', publishedAt: new Date().toISOString(), isFeatured:false, isPublished:true, tags:[] };

export function AdminBlog() {
  const [items, setItems] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [toDelete, setToDelete] = useState<Post | null>(null);
  const [form, setForm] = useState<Omit<Post,'id'>>(EMPTY);
  const [tagsInput, setTagsInput] = useState('');
  const { toast } = useToast();

  const load = async () => { setLoading(true); setItems(await getPosts()); setLoading(false); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setTagsInput(''); setDialogOpen(true); };
  const openEdit = (p: Post) => { setEditing(p); setForm({...p}); setTagsInput((p.tags||[]).join(', ')); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.title || !form.slug) { toast({ variant:'destructive', title:'Error', description:'Title and slug are required.' }); return; }
    const payload = { ...form, tags: tagsInput.split(',').map(t=>t.trim()).filter(Boolean) };
    setSubmitting(true);
    try {
      if (editing) { await updatePost(editing.id, payload); toast({ title:'Updated' }); }
      else { await addPost(payload); toast({ title:'Added' }); }
      await load(); setDialogOpen(false);
    } catch { toast({ variant:'destructive', title:'Error', description:'Save failed.' }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSubmitting(true);
    try { await deletePost(toDelete.id); toast({ title:'Deleted' }); await load(); }
    catch { toast({ variant:'destructive', title:'Error', description:'Delete failed.' }); }
    finally { setSubmitting(false); setDeleteOpen(false); setToDelete(null); }
  };

  return (
    <>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed rounded-xl">
            <p className="text-muted-foreground text-sm">No blog posts yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 border rounded-xl bg-background">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    {p.isFeatured && <Star className="w-3 h-3 text-yellow-500 fill-current" />}
                    <p className="font-semibold text-sm line-clamp-1">{p.title}</p>
                    {!p.isPublished && <span className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded-full">Draft</span>}
                  </div>
                  <p className="text-xs text-muted-foreground">{p.category} · {p.slug}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => openEdit(p)}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => { setToDelete(p); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4 justify-center">
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Add Post</Button>
      </CardFooter>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Blog Post</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold mb-1 block">Title *</label><Input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Slug *</label><Input value={form.slug} onChange={e => setForm(f=>({...f,slug:e.target.value.toLowerCase().replace(/\s+/g,'-')}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Category</label><Input value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Author Name</label><Input value={form.authorName} onChange={e => setForm(f=>({...f,authorName:e.target.value}))} /></div>
              <div className="col-span-2"><label className="text-sm font-semibold mb-1 block">Cover Image URL</label><Input value={form.coverImage||''} onChange={e => setForm(f=>({...f,coverImage:e.target.value}))} /></div>
            </div>
            <div><label className="text-sm font-semibold mb-1 block">Excerpt</label><Textarea rows={2} value={form.excerpt} onChange={e => setForm(f=>({...f,excerpt:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Body (full content)</label><Textarea rows={8} value={form.body} onChange={e => setForm(f=>({...f,body:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Tags (comma-separated)</label><Input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="news, events, academic" /></div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-sm"><Switch checked={form.isFeatured} onCheckedChange={v=>setForm(f=>({...f,isFeatured:v}))} /> Featured</label>
              <label className="flex items-center gap-2 cursor-pointer text-sm"><Switch checked={form.isPublished} onCheckedChange={v=>setForm(f=>({...f,isPublished:v}))} /> Published</label>
            </div>
          </div>
          <DFoot>
            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            <Button onClick={handleSave} disabled={submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
          </DFoot>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete post?</AlertDialogTitle><AlertDialogDescription>"{toDelete?.title}" will be permanently removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} disabled={submitting} className="bg-destructive hover:bg-destructive/90">{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
