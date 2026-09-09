'use server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { getAdminDb } from '@/firebase/server-init';

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  coverImage?: string;
  category: string;
  authorName: string;
  authorAvatar?: string;
  publishedAt: string; // ISO string
  isFeatured: boolean;
  isPublished: boolean;
  tags: string[];
}

export async function getPosts(): Promise<Post[]> {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb.collection('posts').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
  } catch (e) {
    console.warn('Firestore unavailable for posts', e);
    return [];
  }
}

export async function addPost(payload: Omit<Post, 'id'>): Promise<string> {
  const adminDb = getAdminDb();
  const docRef = await adminDb.collection('posts').add(payload);
  revalidateTag('posts');
  revalidatePath('/admin');
  return docRef.id;
}

export async function updatePost(id: string, patch: Partial<Post>): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('posts').doc(id).update(patch);
  revalidateTag('posts');
  revalidatePath('/admin');
}

export async function deletePost(id: string): Promise<void> {
  const adminDb = getAdminDb();
  await adminDb.collection('posts').doc(id).delete();
  revalidateTag('posts');
  revalidatePath('/admin');
}
