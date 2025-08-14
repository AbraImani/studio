
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, DocumentData } from 'firebase/firestore';
import type { UserProfile } from './userService';

export interface FarmerProfile extends UserProfile {
  // We can add insurer-specific fields here later
}

export async function getAllFarmers(): Promise<FarmerProfile[]> {
  try {
    const usersCollection = collection(db, 'users');
    const q = query(usersCollection, where('role', '==', 'farmer'));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
      return [];
    }
    
    const farmersList = querySnapshot.docs.map(doc => {
       const data = doc.data() as DocumentData;
       return {
        uid: data.uid,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        createdAt: data.createdAt.toDate(),
        typeElevage: data.typeElevage,
        nombreAnimaux: data.nombreAnimaux,
        localisation: data.localisation,
       } as FarmerProfile;
    });

    return farmersList;
  } catch (error) {
    console.error("Error fetching farmers: ", error);
    return [];
  }
}
