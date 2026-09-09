'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface FacultyMember {
  id: string;
  name: string;
  designation: string;
  department: string;
  photo?: string;
  bio?: string;
  email?: string;
  phone?: string;
  socialLinks?: { platform: string; url: string }[];
  isPublished: boolean;
  order: number;
}

export async function getFacultyMembers(): Promise<FacultyMember[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('faculty').get();
    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as FacultyMember))
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (e) {
    console.warn('Firestore unavailable for faculty', e);
    return [];
  }
}

export async function addFacultyMember(payload: Omit<FacultyMember, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('faculty').add(payload);
  revalidateTag('faculty');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateFacultyMember(id: string, patch: Partial<FacultyMember>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('faculty').doc(id).update(patch);
  revalidateTag('faculty');
  revalidatePath('/admin');
}

export async function deleteFacultyMember(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('faculty').doc(id).delete();
  revalidateTag('faculty');
  revalidatePath('/admin');
}
