
'use server';

import { db, auth } from '@/lib/firebase';
import { collection, getDocs, orderBy, query, limit, where } from 'firebase/firestore';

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

const mockHistory: Omit<AnalysisHistoryItem, 'id'>[] = [
    {
        animalId: "COW-001",
        date: "2024-05-20",
        animal: "Bessie",
        image: "https://images.unsplash.com/photo-1570042707185-8178385b03f1?q=80&w=600&h=400&fit=crop",
        summary: "Détection précoce de la mammite. L'animal présente un léger gonflement de la mamelle et une gêne.",
        status: 'Modéré',
        urgency: 'Recommandée',
        recommendations: "Administrer un traitement antibiotique intramammaire. Isoler l'animal et surveiller les progrès.",
        recurring: false,
        report: "L'analyse de l'image de la mamelle montre des signes d'inflammation compatibles avec une mammite. La description du comportement confirme l'inconfort. Le traitement doit être initié rapidement pour éviter les complications.",
        detectedRisks: ["Mammite", "Infection bactérienne"],
        insuranceTriggered: false,
    },
    {
        animalId: "SHEEP-003",
        date: "2024-05-18",
        animal: "Shaun",
        image: "https://images.unsplash.com/photo-1588466585717-220761e03318?q=80&w=600&h=400&fit=crop",
        summary: "Suspicion de piroplasmose. L'animal semble léthargique et présente une perte d'appétit.",
        status: 'Critique',
        urgency: 'Urgente',
        recommendations: "Consultation vétérinaire immédiate requise. Des analyses de sang sont nécessaires pour confirmer le diagnostic.",
        recurring: false,
        report: "La léthargie sévère et la perte d'appétit combinées à la localisation géographique suggèrent une forte probabilité de piroplasmose, une maladie transmise par les tiques. Une intervention est urgente.",
        detectedRisks: ["Piroplasmose", "Maladie parasitaire"],
        insuranceTriggered: true,
    },
    {
        animalId: "COW-002",
        date: "2024-05-15",
        animal: "Clara la Vache",
        image: "https://images.unsplash.com/photo-1594224343992-9a04a11b22e7?q=80&w=600&h=400&fit=crop",
        summary: "Bon état de santé général. Aucun signe de maladie ou de détresse détecté.",
        status: 'Léger',
        urgency: 'Non urgente',
        recommendations: "Continuer le suivi régulier et maintenir une bonne alimentation.",
        recurring: false,
        report: "L'animal semble en bonne santé, avec un pelage brillant et un comportement alerte. Aucune anomalie n'a été détectée dans les médias fournis. C'est un excellent exemple de bonne gestion du troupeau.",
        detectedRisks: [],
        insuranceTriggered: false,
        forSale: true,
        price: 2500,
    }
];


export async function getAnalysisHistory(userId: string): Promise<AnalysisHistoryItem[]> {
  if (!userId) {
    console.error("User ID is required to fetch analysis history.");
    return [];
  }
  
  // // --- DYNAMIC DATA ---
  // try {
  //   const historyCollection = collection(db, 'analysisHistory');
  //   const q = query(
  //     historyCollection, 
  //     where('userId', '==', userId), 
  //     orderBy('createdAt', 'desc'), 
  //     limit(50)
  //   );
  //   const historySnapshot = await getDocs(q);

  //   if (historySnapshot.empty) {
  //     return [];
  //   }
    
  //   const historyList = historySnapshot.docs.map(doc => {
  //      const data = doc.data();
  //      return {
  //        id: doc.id,
  //        animalId: data.animalId || doc.id,
  //        date: data.date,
  //        animal: data.animal,
  //        image: data.image,
  //        summary: data.summary,
  //        status: data.status,
  //        urgency: data.urgency,
  //        recommendations: data.recommendations,
  //        recurring: data.recurring,
  //        report: data.report,
  //        detectedRisks: data.detectedRisks,
  //        insuranceTriggered: data.insuranceTriggered || false,
  //        forSale: data.forSale || false,
  //        price: data.price,
  //      } as AnalysisHistoryItem;
  //   });

  //   return historyList;
  // } catch (error) {
  //   console.error("Error fetching analysis history: ", error);
  //   // In case of error, we can return a default or empty list
  //   return [];
  // }
  
  // --- MOCK DATA FOR DEMO ---
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  return mockHistory.map((item, index) => ({ ...item, id: `mock-${index}` }));
}
