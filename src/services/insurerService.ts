
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, DocumentData } from 'firebase/firestore';
import type { UserProfile } from './userService';
import type { AnalysisHistoryItem } from './historyService';

export interface FarmerProfile extends UserProfile {
  analysisCount: number;
  criticalAlerts: number;
}

export async function getAllFarmersWithStats(): Promise<FarmerProfile[]> {
  try {
    // 1. Get all farmers
    const usersCollection = collection(db, 'users');
    const farmersQuery = query(usersCollection, where('role', '==', 'farmer'));
    const farmersSnapshot = await getDocs(farmersQuery);

    if (farmersSnapshot.empty) {
      return [];
    }
    
    const farmersList = farmersSnapshot.docs.map(doc => doc.data() as UserProfile);

    // 2. Get all analysis history
    const historyCollection = collection(db, 'analysisHistory');
    const historySnapshot = await getDocs(historyCollection);
    const allAnalyses = historySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as (AnalysisHistoryItem & { userId: string })[];

    // 3. Map analyses to farmers and calculate stats
    const farmersWithStats = farmersList.map(farmer => {
      const farmerAnalyses = allAnalyses.filter(analysis => analysis.userId === farmer.uid);
      const criticalAlerts = farmerAnalyses.filter(a => a.status === 'Critique').length;
      
      return {
        ...farmer,
        createdAt: farmer.createdAt,
        analysisCount: farmerAnalyses.length,
        criticalAlerts: criticalAlerts,
      } as FarmerProfile;
    });

    return farmersWithStats;

  } catch (error) {
    console.error("Error fetching farmers with stats: ", error);
    return [];
  }
}
