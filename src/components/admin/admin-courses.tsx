'use client';

import { useState, useEffect } from 'react';
import { getCourses, addCourse, updateCourse, deleteCourse, type Course } from '@/firebase/services/courses';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter as DFoot, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Edit, Loader2, Plus, Trash2, BookOpen } from 'lucide-react';

const EMPTY: Omit<Course,'id'> = { title:'', code:'', department:'', description:'', duration:'', credits:3, instructor:'', isPublished:true, tags:[] };

export function AdminCourses() {
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [toDelete, setToDelete] = useState<Course | null>(null);
  const [form, setForm] = useState<Omit<Course,'id'>>(EMPTY);
  const [tagsInput, setTagsInput] = useState('');
  const { toast } = useToast();

  const load = async () => { setLoading(true); setItems(await getCourses()); setLoading(false); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setTagsInput(''); setDialogOpen(true); };
  const openEdit = (c: Course) => { setEditing(c); setForm({...c}); setTagsInput((c.tags||[]).join(', ')); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.title || !form.code) { toast({ variant:'destructive', title:'Error', description:'Title and code are required.' }); return; }
    const payload = { ...form, tags: tagsInput.split(',').map(t=>t.trim()).filter(Boolean) };
    setSubmitting(true);
    try {
      if (editing) { await updateCourse(editing.id, payload); toast({ title:'Updated' }); }
      else { await addCourse(payload); toast({ title:'Added' }); }
      await load(); setDialogOpen(false);
    } catch { toast({ variant:'destructive', title:'Error', description:'Save failed.' }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSubmitting(true);
    try { await deleteCourse(toDelete.id); toast({ title:'Deleted' }); await load(); }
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
            <BookOpen className="w-8 h-8 text-muted-foreground/30 mb-2" />
            <p className="text-muted-foreground text-sm">No courses yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(c => (
              <div key={c.id} className="flex items-center gap-3 p-3 border rounded-xl bg-background">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0"><BookOpen className="w-4 h-4 text-primary" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm line-clamp-1">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.code} · {c.department}{c.credits ? ` · ${c.credits} credits` : ''}</p>
                </div>
                {!c.isPublished && <span className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded-full">Draft</span>}
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => { setToDelete(c); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4 justify-center">
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Add Course</Button>
      </CardFooter>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Course</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold mb-1 block">Title *</label><Input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Code *</label><Input value={form.code} onChange={e => setForm(f=>({...f,code:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Department</label><Input value={form.department} onChange={e => setForm(f=>({...f,department:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Instructor</label><Input value={form.instructor||''} onChange={e => setForm(f=>({...f,instructor:e.target.value}))} /></div>
              <div><label className="text-sm font-semibold mb-1 block">Duration</label><Input value={form.duration||''} onChange={e => setForm(f=>({...f,duration:e.target.value}))} placeholder="e.g. 3 years" /></div>
              <div><label className="text-sm font-semibold mb-1 block">Credits</label><Input type="number" value={form.credits??''} onChange={e => setForm(f=>({...f,credits:parseInt(e.target.value)||0}))} /></div>
              <div className="col-span-2"><label className="text-sm font-semibold mb-1 block">Cover Image URL</label><Input value={form.coverImage||''} onChange={e => setForm(f=>({...f,coverImage:e.target.value}))} /></div>
              <div className="col-span-2"><label className="text-sm font-semibold mb-1 block">Syllabus URL (PDF)</label><Input value={form.syllabus||''} onChange={e => setForm(f=>({...f,syllabus:e.target.value}))} /></div>
            </div>
            <div><label className="text-sm font-semibold mb-1 block">Description</label><Textarea rows={3} value={form.description||''} onChange={e => setForm(f=>({...f,description:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Tags (comma-separated)</label><Input value={tagsInput} onChange={e => setTagsInput(e.target.value)} /></div>
            <label className="flex items-center gap-2 cursor-pointer text-sm"><Switch checked={form.isPublished} onCheckedChange={v=>setForm(f=>({...f,isPublished:v}))} /> Published</label>
          </div>
          <DFoot>
            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            <Button onClick={handleSave} disabled={submitting}>{submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
          </DFoot>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete course?</AlertDialogTitle><AlertDialogDescription>"{toDelete?.title}" will be permanently removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} disabled={submitting} className="bg-destructive hover:bg-destructive/90">{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
