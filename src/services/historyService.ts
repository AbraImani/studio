
'use server';

import { db, auth } from '@/lib/firebase';
import { collection, getDocs, orderBy, query, limit, where, Timestamp } from 'firebase/firestore';

export interface AnalysisHistoryItem {
  id: string;
  animalId: string;
  date: string;
  animal: string;
  image: string;
  summary: string;
  status: 'Léger' | 'Modéré' | 'Critique';
  urgency: 'Non urgente' | 'Recommandée' | 'Urgente';
  recommendations: string;
  recurring: boolean;
  report: string;
  detectedRisks: string[];
  insuranceTriggered: boolean;
  forSale?: boolean;
  price?: number;
}

export async function getAnalysisHistory(userId: string): Promise<AnalysisHistoryItem[]> {
  if (!userId) {
    console.error("User ID is required to fetch analysis history.");
    return [];
  }
  
  try {
    const historyCollection = collection(db, 'analysisHistory');
    const q = query(
      historyCollection, 
      where('userId', '==', userId), 
      orderBy('createdAt', 'desc'), 
      limit(50)
    );
    const historySnapshot = await getDocs(q);

    if (historySnapshot.empty) {
      return [];
    }
    
    const historyList = historySnapshot.docs.map(doc => {
       const data = doc.data();
       
       // Ensure date is a string. Firestore Timestamps need conversion.
       let dateString = data.date;
       if (data.createdAt instanceof Timestamp) {
         dateString = data.createdAt.toDate().toISOString().split('T')[0];
       }

       return {
         id: doc.id,
         animalId: data.animalId || doc.id,
         date: dateString,
         animal: data.animal,
         image: data.image,
         summary: data.summary,
         status: data.status,
         urgency: data.urgency,
         recommendations: data.recommendations,
         recurring: data.recurring,
         report: data.report,
         detectedRisks: data.detectedRisks,
         insuranceTriggered: data.insuranceTriggered || false,
         forSale: data.forSale || false,
         price: data.price,
       } as AnalysisHistoryItem;
    });

    return historyList;
  } catch (error) {
    console.error("Error fetching analysis history: ", error);
    return [];
  }
}
