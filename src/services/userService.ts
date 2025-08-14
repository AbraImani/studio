
'use server';

import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, setDoc, DocumentData } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: 'farmer' | 'insurer' | 'buyer';
  createdAt: Date;
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userDocRef = doc(db, 'users', uid);
    const userDocSnap = await getDoc(userDocRef);

    if (userDocSnap.exists()) {
      const data = userDocSnap.data() as DocumentData;
      return {
        uid: data.uid,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        createdAt: data.createdAt.toDate(),
      } as UserProfile;
    } else {
      console.log('No such document!');
      return null;
    }
  } catch (error) {
    console.error("Error getting user profile: ", error);
    return null;
  }
}

export async function updateUserProfile(uid: string, data: Partial<UserProfile>): Promise<void> {
  try {
    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, data);
  } catch (error) {
    console.error("Error updating user profile: ", error);
    throw error;
  }
}

    