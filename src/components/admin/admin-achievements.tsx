'use client';

import { useState, useEffect } from 'react';
import { getAchievements, addAchievement, updateAchievement, deleteAchievement, type Achievement } from '@/firebase/services/achievements';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter as DFoot, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Edit, Loader2, Plus, Trash2, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

const CATS = ['Sports','Academic','Cultural','NCC','Other'] as const;
const LEVELS = ['School','District','State','National','International'] as const;
const LEVEL_COLOR: Record<string, string> = { International:'text-yellow-500', National:'text-yellow-400', State:'text-slate-400', District:'text-amber-600', School:'text-blue-400' };
const EMPTY: Omit<Achievement,'id'> = { studentName:'', title:'', category:'Sports', level:'State', date: new Date().toISOString().split('T')[0], isPublished:true };

export function AdminAchievements() {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Achievement | null>(null);
  const [toDelete, setToDelete] = useState<Achievement | null>(null);
  const [form, setForm] = useState<Omit<Achievement,'id'>>(EMPTY);
  const { toast } = useToast();

  const load = async () => { setLoading(true); setItems(await getAchievements()); setLoading(false); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setDialogOpen(true); };
  const openEdit = (a: Achievement) => { setEditing(a); setForm({...a}); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.studentName || !form.title) { toast({ variant:'destructive', title:'Error', description:'Student name and title are required.' }); return; }
    setSubmitting(true);
    try {
      if (editing) { await updateAchievement(editing.id, form); toast({ title:'Updated' }); }
      else { await addAchievement(form); toast({ title:'Added' }); }
      await load(); setDialogOpen(false);
    } catch { toast({ variant:'destructive', title:'Error', description:'Save failed.' }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSubmitting(true);
    try { await deleteAchievement(toDelete.id); toast({ title:'Deleted' }); await load(); }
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
            <Trophy className="w-8 h-8 text-muted-foreground/30 mb-2" />
            <p className="text-muted-foreground text-sm">No achievements yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(a => (
              <div key={a.id} className="flex items-center gap-3 p-3 border rounded-xl bg-background">
                <Trophy className={cn('w-5 h-5 flex-shrink-0', LEVEL_COLOR[a.level])} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm line-clamp-1">{a.title}</p>
                  <p className="text-xs text-muted-foreground">{a.studentName} · {a.category} · {a.level}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm" onClick={() => openEdit(a)}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => { setToDelete(a); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4 justify-center">
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Add Achievement</Button>
      </CardFooter>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Achievement</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><label className="text-sm font-semibold mb-1 block">Achievement Title *</label><Input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Student Name *</label><Input value={form.studentName} onChange={e => setForm(f=>({...f,studentName:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Photo URL (optional)</label><Input value={form.photo||''} onChange={e => setForm(f=>({...f,photo:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Description</label><Textarea rows={3} value={form.description||''} onChange={e => setForm(f=>({...f,description:e.target.value}))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold mb-1 block">Category</label>
                <Select value={form.category} onValueChange={v => setForm(f=>({...f,category:v as any}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATS.map(c=><SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-semibold mb-1 block">Level</label>
                <Select value={form.level} onValueChange={v => setForm(f=>({...f,level:v as any}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{LEVELS.map(l=><SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-semibold mb-1 block">Date</label><Input type="date" value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} /></div>
            </div>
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
          <AlertDialogHeader><AlertDialogTitle>Delete achievement?</AlertDialogTitle><AlertDialogDescription>This will be permanently removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} disabled={submitting} className="bg-destructive hover:bg-destructive/90">{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
