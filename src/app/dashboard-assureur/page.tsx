
'use client';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Logo } from '@/components/logo';
import Link from 'next/link';
import {
  LogOut,
  PanelLeft,
  Settings,
  User,
  LayoutGrid,
  Loader2,
  Users,
  MapPin,
  Tractor,
  BarChartHorizontal,
  AlertTriangle,
  Activity,
  BarChart3,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useEffect, useState, useMemo } from 'react';
import { getAllFarmersWithStats, type FarmerProfile } from '@/services/insurerService';
import { Badge } from '@/components/ui/badge';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

export default function AssureurDashboardPage() {
    const [user, loadingAuth] = useAuthState(auth);
    const [farmers, setFarmers] = useState<FarmerProfile[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        async function fetchFarmers() {
            setLoadingData(true);
            const farmerList = await getAllFarmersWithStats();
            setFarmers(farmerList);
            setLoadingData(false);
        }
        fetchFarmers();
    }, []);

    const stats = useMemo(() => {
        if (loadingData) return null;
        const totalFarmers = farmers.length;
        const totalAnalyses = farmers.reduce((sum, farmer) => sum + farmer.analysisCount, 0);
        const totalCriticalAlerts = farmers.reduce((sum, farmer) => sum + farmer.criticalAlerts, 0);
        return { totalFarmers, totalAnalyses, totalCriticalAlerts };
    }, [farmers, loadingData]);


  if (loadingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }
  return (
    <SidebarProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[auto_1fr]">
        <Sidebar className="hidden lg:flex lg:flex-col" collapsible="icon">
          <SidebarHeader>
            <Link href="#" className="flex items-center gap-2">
              <Logo className="h-8 w-auto" />
              <span className="font-headline text-xl text-primary-foreground">
                AgriSure AI
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
               <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard-assureur'} tooltip="Tableau de bord">
                  <Link href="/dashboard-assureur">
                    <LayoutGrid />
                    <span>Tableau de bord</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard-assureur/statistics'} tooltip="Statistiques">
                  <Link href="/dashboard-assureur/statistics">
                    <BarChart3 />
                    <span>Statistiques</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-2">
            <SidebarMenu>
               <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Paramètres">
                  <Link href="#">
                    <Settings />
                    <span>Paramètres</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Déconnexion" onClick={() => auth.signOut()}>
                  <Link href="/login">
                    <LogOut />
                    <span>Déconnexion</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarTrigger asChild>
                  <SidebarMenuButton tooltip="Réduire le menu">
                    <PanelLeft />
                    <span>Réduire le menu</span>
                  </SidebarMenuButton>
                </SidebarTrigger>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <div className="flex flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 sm:px-6">
            <SidebarTrigger className="lg:hidden" />
            <div className="flex-1">
                <Link href="#" className="flex items-center gap-2 font-headline text-xl">
                  <Logo className="h-8 w-auto" />
                   <span className="hidden sm:inline">AgriSure AI - Espace Assureur</span>
                </Link>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1579621970588-a35d0e7ab952?q=80&w=100&h=100&fit=crop" alt="Assureur" data-ai-hint="insurance agent avatar" />
                    <AvatarFallback>AS</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mon Compte</DropdownMenuLabel>
                <DropdownMenuSeparator />
                 <DropdownMenuItem asChild>
                    <Link href="#">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profil</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="#">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Paramètres</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild onClick={() => auth.signOut()}>
                  <Link href="/login">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Se déconnecter</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95 space-y-8">
           <div className="max-w-7xl mx-auto space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Agriculteurs Assurés</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loadingData ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stats?.totalFarmers}</div>}
                        <p className="text-xs text-muted-foreground">Total des clients actifs</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Analyses Réalisées</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loadingData ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stats?.totalAnalyses}</div>}
                        <p className="text-xs text-muted-foreground">Dans tout le portefeuille</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Alertes Critiques Actives</CardTitle>
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        {loadingData ? <Skeleton className="h-8 w-8" /> : <div className="text-2xl font-bold">{stats?.totalCriticalAlerts}</div>}
                        <p className="text-xs text-muted-foreground">Exploitations à risque élevé</p>
                    </CardContent>
                </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Suivi des Exploitations</CardTitle>
                <CardDescription>
                  Suivez vos clients agriculteurs et l'état de santé de leurs exploitations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingData ? (
                   <div className="space-y-2">
                     {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                   </div>
                ) : farmers.length === 0 ? (
                  <div className="text-center text-muted-foreground py-12">
                     <p>Aucun agriculteur trouvé.</p>
                     <p className="text-sm">De nouveaux agriculteurs apparaîtront ici lorsqu'ils s'inscriront.</p>
                  </div>
                ) : (
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead><Users className="inline-block mr-2 h-4 w-4"/>Agriculteur</TableHead>
                                <TableHead><Tractor className="inline-block mr-2 h-4 w-4"/>Type d'élevage</TableHead>
                                <TableHead><MapPin className="inline-block mr-2 h-4 w-4"/>Localisation</TableHead>
                                <TableHead className="text-center"><BarChartHorizontal className="inline-block mr-2 h-4 w-4"/>Analyses</TableHead>
                                <TableHead className="text-center"><AlertTriangle className="inline-block mr-2 h-4 w-4"/>Alertes Critiques</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {farmers.map(farmer => (
                                <TableRow key={farmer.uid}>
                                    <TableCell className="font-medium">{farmer.name}</TableCell>
                                    <TableCell>{farmer.typeElevage || 'N/A'}</TableCell>
                                    <TableCell>{farmer.localisation || 'N/A'}</TableCell>
                                    <TableCell className="text-center">{farmer.analysisCount}</TableCell>
                                    <TableCell className="text-center">
                                        {farmer.criticalAlerts > 0 ? (
                                            <Badge variant="destructive">{farmer.criticalAlerts}</Badge>
                                        ) : (
                                            <Badge variant="secondary">{farmer.criticalAlerts}</Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard-assureur/dossier/${farmer.uid}`)}>
                                        Voir le dossier
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                )}
              </CardContent>
            </Card>
           </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
