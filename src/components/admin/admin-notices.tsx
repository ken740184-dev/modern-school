'use client';

import { useState, useEffect } from 'react';
import { getNotices, addNotice, updateNotice, deleteNotice, type Notice } from '@/firebase/services/notices';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter as DFoot, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Edit, Loader2, Plus, Trash2, Pin, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';

const TYPES = ['ANNOUNCEMENT','NOTICE','CIRCULAR','EXAM','HOLIDAY','EVENT'] as const;
const TYPE_COLORS: Record<string, string> = {
  ANNOUNCEMENT: 'bg-blue-100 text-blue-700', NOTICE: 'bg-gray-100 text-gray-700',
  CIRCULAR: 'bg-green-100 text-green-700', EXAM: 'bg-orange-100 text-orange-700',
  HOLIDAY: 'bg-purple-100 text-purple-700', EVENT: 'bg-pink-100 text-pink-700',
};

const EMPTY: Omit<Notice,'id'> = { title:'', body:'', type:'NOTICE', isPinned:false, date: new Date().toISOString().split('T')[0], isPublished:true };

export function AdminNotices() {
  const [items, setItems] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState<Notice | null>(null);
  const [toDelete, setToDelete] = useState<Notice | null>(null);
  const [form, setForm] = useState<Omit<Notice,'id'>>(EMPTY);
  const { toast } = useToast();

  const load = async () => { setLoading(true); setItems(await getNotices()); setLoading(false); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setDialogOpen(true); };
  const openEdit = (n: Notice) => { setEditing(n); setForm({ title:n.title, body:n.body, type:n.type, isPinned:n.isPinned, date:n.date, attachmentUrl:n.attachmentUrl, isPublished:n.isPublished }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.title || !form.body) { toast({ variant:'destructive', title:'Error', description:'Title and body are required.' }); return; }
    setSubmitting(true);
    try {
      if (editing) { await updateNotice(editing.id, form); toast({ title:'Updated' }); }
      else { await addNotice(form); toast({ title:'Added' }); }
      await load(); setDialogOpen(false);
    } catch { toast({ variant:'destructive', title:'Error', description:'Save failed.' }); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setSubmitting(true);
    try { await deleteNotice(toDelete.id); toast({ title:'Deleted' }); await load(); }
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
            <p className="text-muted-foreground text-sm">No notices yet. Add one below.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map(n => (
              <div key={n.id} className="flex items-start gap-3 p-3 border rounded-xl bg-background">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {n.isPinned && <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white"><Pin className="w-2.5 h-2.5" /> Pinned</span>}
                    <span className={cn('px-2 py-0.5 text-xs font-bold rounded-full', TYPE_COLORS[n.type])}>{n.type}</span>
                    {!n.isPublished && <span className="px-2 py-0.5 text-xs bg-muted text-muted-foreground rounded-full">Draft</span>}
                  </div>
                  <p className="font-semibold text-sm text-foreground line-clamp-1">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{n.date}</p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={() => openEdit(n)}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button variant="destructive" size="sm" onClick={() => { setToDelete(n); setDeleteOpen(true); }}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4 justify-center">
        <Button onClick={openNew}><Plus className="mr-2 h-4 w-4" /> Add Notice</Button>
      </CardFooter>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'New'} Notice</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div><label className="text-sm font-semibold mb-1 block">Title *</label><Input value={form.title} onChange={e => setForm(f=>({...f,title:e.target.value}))} /></div>
            <div><label className="text-sm font-semibold mb-1 block">Body *</label><Textarea rows={4} value={form.body} onChange={e => setForm(f=>({...f,body:e.target.value}))} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-sm font-semibold mb-1 block">Type</label>
                <Select value={form.type} onValueChange={v => setForm(f=>({...f,type:v as any}))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TYPES.map(t=><SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><label className="text-sm font-semibold mb-1 block">Date</label><Input type="date" value={form.date} onChange={e => setForm(f=>({...f,date:e.target.value}))} /></div>
            </div>
            <div><label className="text-sm font-semibold mb-1 block">Attachment URL (PDF, optional)</label><Input value={form.attachmentUrl||''} onChange={e => setForm(f=>({...f,attachmentUrl:e.target.value}))} placeholder="https://..." /></div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-sm"><Switch checked={form.isPinned} onCheckedChange={v=>setForm(f=>({...f,isPinned:v}))} /> Pinned</label>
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
          <AlertDialogHeader><AlertDialogTitle>Delete notice?</AlertDialogTitle><AlertDialogDescription>"{toDelete?.title}" will be permanently removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleDelete} disabled={submitting} className="bg-destructive hover:bg-destructive/90">{submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
