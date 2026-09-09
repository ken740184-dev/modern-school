'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface Notice {
  id: string;
  title: string;
  body: string;
  type: 'ANNOUNCEMENT' | 'NOTICE' | 'CIRCULAR' | 'EXAM' | 'HOLIDAY' | 'EVENT';
  isPinned: boolean;
  date: string; // ISO string
  attachmentUrl?: string;
  isPublished: boolean;
}

export async function getNotices(): Promise<Notice[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('notices').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notice));
  } catch (e) {
    console.warn('Firestore unavailable for notices', e);
    return [];
  }
}

export async function addNotice(payload: Omit<Notice, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('notices').add(payload);
  revalidateTag('notices');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateNotice(id: string, patch: Partial<Notice>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('notices').doc(id).update(patch);
  revalidateTag('notices');
  revalidatePath('/admin');
}

export async function deleteNotice(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('notices').doc(id).delete();
  revalidateTag('notices');
  revalidatePath('/admin');
}
