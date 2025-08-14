
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, doc, getDoc, orderBy } from 'firebase/firestore';
import type { UserProfile } from './userService';
import type { AnalysisHistoryItem } from './historyService';

export interface FarmerProfile extends UserProfile {
  analysisCount: number;
  criticalAlerts: number;
}

export interface FarmerDetails {
    profile: UserProfile;
    history: AnalysisHistoryItem[];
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

export async function getFarmerDetails(uid: string): Promise<FarmerDetails | null> {
    if (!uid) return null;

    try {
        // Get user profile
        const userDocRef = doc(db, 'users', uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
            console.error("No farmer found with this UID");
            return null;
        }
        const profile = userDocSnap.data() as UserProfile;

        // Get analysis history
        const historyCollection = collection(db, 'analysisHistory');
        const q = query(
            historyCollection, 
            where('userId', '==', uid),
            orderBy('createdAt', 'desc')
        );
        const historySnapshot = await getDocs(q);

        const history = historySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data
            } as AnalysisHistoryItem;
        });

        return { profile, history };

    } catch (error) {
        console.error("Error fetching farmer details:", error);
        return null;
    }
}

export async function getInsurerStats() {
    try {
        const historyCollection = collection(db, 'analysisHistory');
        const historySnapshot = await getDocs(historyCollection);
        const allAnalyses = historySnapshot.docs.map(doc => doc.data() as (AnalysisHistoryItem & {userId: string}));
        
        const usersCollection = collection(db, 'users');
        const usersSnapshot = await getDocs(usersCollection);
        const users = usersSnapshot.docs.map(doc => doc.data() as UserProfile);
        const userMap = new Map(users.map(u => [u.uid, u]));


        const locationStats: { [location: string]: { saines: number; modérées: number; critiques: number } } = {};
        const overallStatusCount = { 'Léger': 0, 'Modéré': 0, 'Critique': 0 };

        allAnalyses.forEach(analysis => {
            const user = userMap.get(analysis.userId);
            if (user && user.role === 'farmer' && user.localisation) {
                if (!locationStats[user.localisation]) {
                    locationStats[user.localisation] = { saines: 0, modérées: 0, critiques: 0 };
                }

                if(analysis.status === 'Léger') locationStats[user.localisation].saines++;
                if(analysis.status === 'Modéré') locationStats[user.localisation].modérées++;
                if(analysis.status === 'Critique') locationStats[user.localisation].critiques++;
            }
            
            if (overallStatusCount[analysis.status] !== undefined) {
              overallStatusCount[analysis.status]++;
            }
        });

        return { locationStats, overallStatusCount };
    } catch (error) {
        console.error("Error fetching insurer stats: ", error);
        return { locationStats: {}, overallStatusCount: { 'Léger': 0, 'Modéré': 0, 'Critique': 0 } };
    }
}
