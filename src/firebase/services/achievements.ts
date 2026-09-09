'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface Achievement {
  id: string;
  studentName: string;
  photo?: string;
  title: string;
  description?: string;
  category: 'Sports' | 'Academic' | 'Cultural' | 'NCC' | 'Other';
  date: string; // ISO string
  level: 'School' | 'District' | 'State' | 'National' | 'International';
  isPublished: boolean;
}

export async function getAchievements(): Promise<Achievement[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('achievements').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Achievement));
  } catch (e) {
    console.warn('Firestore unavailable for achievements', e);
    return [];
  }
}

export async function addAchievement(payload: Omit<Achievement, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('achievements').add(payload);
  revalidateTag('achievements');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateAchievement(id: string, patch: Partial<Achievement>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('achievements').doc(id).update(patch);
  revalidateTag('achievements');
  revalidatePath('/admin');
}

export async function deleteAchievement(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('achievements').doc(id).delete();
  revalidateTag('achievements');
  revalidatePath('/admin');
}
