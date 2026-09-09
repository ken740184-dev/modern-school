'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface Course {
  id: string;
  title: string;
  code: string;
  description?: string;
  department: string;
  duration?: string;
  credits?: number;
  instructor?: string;
  coverImage?: string;
  syllabus?: string;
  isPublished: boolean;
  tags: string[];
}

export async function getCourses(): Promise<Course[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('courses').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
  } catch (e) {
    console.warn('Firestore unavailable for courses', e);
    return [];
  }
}

export async function addCourse(payload: Omit<Course, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('courses').add(payload);
  revalidateTag('courses');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updateCourse(id: string, patch: Partial<Course>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('courses').doc(id).update(patch);
  revalidateTag('courses');
  revalidatePath('/admin');
}

export async function deleteCourse(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('courses').doc(id).delete();
  revalidateTag('courses');
  revalidatePath('/admin');
}
