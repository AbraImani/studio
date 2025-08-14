
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';

export interface AnalysisHistoryItem {
  id: string;
  date: string;
  animal: string;
  image: string;
  summary: string;
  status: 'Léger' | 'Modéré' | 'Critique';
  urgency: 'Non urgente' | 'Recommandée' | 'Urgente';
  recommendations: string;
  recurring: boolean;
}

export async function getAnalysisHistory(): Promise<AnalysisHistoryItem[]> {
  try {
    const historyCollection = collection(db, 'analysisHistory');
    const q = query(historyCollection, orderBy('date', 'desc'));
    const historySnapshot = await getDocs(q);

    if (historySnapshot.empty) {
      console.log('No analysis history found. Seeding with initial data...');
      // This is where you might want to seed your database in a real app
      // For this demo, we'll return an empty array if it's empty.
      return [];
    }
    
    const historyList = historySnapshot.docs.map(doc => {
       const data = doc.data();
       return {
         id: doc.id,
         date: data.date,
         animal: data.animal,
         image: data.image,
         summary: data.summary,
         status: data.status,
         urgency: data.urgency,
         recommendations: data.recommendations,
         recurring: data.recurring,
       } as AnalysisHistoryItem;
    });

    return historyList;
  } catch (error) {
    console.error("Error fetching analysis history: ", error);
    // In case of error, we can return a default or empty list
    return [];
  }
}
