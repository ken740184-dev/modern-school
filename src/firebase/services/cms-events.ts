'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface CmsEvent {
  id: string;
  title: string;
  description?: string;
  eventType: 'registrable' | 'holiday' | 'exam' | 'cultural' | 'sports' | 'other';
  category?: string;
  status: 'OPEN' | 'CLOSED' | 'UPCOMING';
  startDate: string; // ISO string
  endDate?: string;
  location?: string;
  totalSeats?: number;
  filledSeats?: number;
  registerLink?: string;
  detailsLink?: string;
  coverImage?: string;
  isPublished: boolean;
}

export async function getCmsEvents(): Promise<CmsEvent[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('cmsEvents').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CmsEvent));
  } catch (e) {
    console.warn('Firestore unavailable for cmsEvents', e);
    return [];
  }
}

export async function addCmsEvent(payload: Omit<CmsEvent, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('cmsEvents').add(payload);
  revalidateTag('cmsEvents');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateCmsEvent(id: string, patch: Partial<CmsEvent>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('cmsEvents').doc(id).update(patch);
  revalidateTag('cmsEvents');
  revalidatePath('/admin');
}

export async function deleteCmsEvent(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('cmsEvents').doc(id).delete();
  revalidateTag('cmsEvents');
  revalidatePath('/admin');
}
