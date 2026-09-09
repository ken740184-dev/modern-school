'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface CmsUser {
  id: string;
  name: string;
  role: 'student' | 'teacher' | 'admin';
  photo?: string;
  department?: string;
  email?: string;
  phone?: string;
  bio?: string;
  isPublished: boolean;
}

export async function getCmsUsers(): Promise<CmsUser[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('cmsUsers').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as CmsUser));
  } catch (e) {
    console.warn('Firestore unavailable for cmsUsers', e);
    return [];
  }
}

export async function addCmsUser(payload: Omit<CmsUser, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('cmsUsers').add(payload);
  revalidateTag('cmsUsers');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateCmsUser(id: string, patch: Partial<CmsUser>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('cmsUsers').doc(id).update(patch);
  revalidateTag('cmsUsers');
  revalidatePath('/admin');
}

export async function deleteCmsUser(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('cmsUsers').doc(id).delete();
  revalidateTag('cmsUsers');
  revalidatePath('/admin');
}
