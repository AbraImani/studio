
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore';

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
  report: string;
  detectedRisks: string[];
}

export async function getAnalysisHistory(): Promise<AnalysisHistoryItem[]> {
  try {
    const historyCollection = collection(db, 'analysisHistory');
    const q = query(historyCollection, orderBy('createdAt', 'desc'), limit(20));
    const historySnapshot = await getDocs(q);

    if (historySnapshot.empty) {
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
         report: data.report,
         detectedRisks: data.detectedRisks,
       } as AnalysisHistoryItem;
    });

    return historyList;
  } catch (error) {
    console.error("Error fetching analysis history: ", error);
    // In case of error, we can return a default or empty list
    return [];
  }
}

    