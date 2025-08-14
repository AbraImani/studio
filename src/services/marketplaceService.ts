
'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDocs, query, updateDoc, where } from 'firebase/firestore';
import type { AnalysisHistoryItem } from './historyService';
import type { UserProfile } from './userService';

export interface ForSaleAnimal extends AnalysisHistoryItem {
    farmerLocation: string;
    farmerEmail: string;
}

export async function listAnimalForSale(analysisId: string, price: number) {
  if (!analysisId || !price) {
    throw new Error("Analysis ID and price are required.");
  }
  try {
    const analysisDocRef = doc(db, 'analysisHistory', analysisId);
    await updateDoc(analysisDocRef, {
      forSale: true,
      price: price,
      listedAt: new Date(),
    });
  } catch (error) {
    console.error("Error listing animal for sale: ", error);
    throw error;
  }
}

export async function getAnimalsForSale(): Promise<ForSaleAnimal[]> {
  try {
    // 1. Get all analyses marked for sale
    const historyCollection = collection(db, 'analysisHistory');
    const q = query(historyCollection, where('forSale', '==', true));
    const saleSnapshot = await getDocs(q);

    if (saleSnapshot.empty) {
      return [];
    }

    const forSaleItems = saleSnapshot.docs.map(doc => ({
        id: doc.id,
        ...(doc.data() as Omit<AnalysisHistoryItem, 'id'> & { userId: string })
    }));

    // 2. Get all users to map farmer location and email
    const usersCollection = collection(db, 'users');
    const usersSnapshot = await getDocs(usersCollection);
    const usersMap = new Map(usersSnapshot.docs.map(d => [d.id, d.data() as UserProfile]));

    // 3. Combine data
    const results = forSaleItems.map(item => {
        const farmer = usersMap.get(item.userId);
        return {
            ...item,
            farmerLocation: farmer?.localisation || 'N/A',
            farmerEmail: farmer?.email || '',
        } as ForSaleAnimal;
    }).filter(item => item.farmerEmail); // Ensure we only show items where we can contact the farmer

    return results;
  } catch (error) {
    console.error("Error fetching animals for sale: ", error);
    return [];
  }
}
