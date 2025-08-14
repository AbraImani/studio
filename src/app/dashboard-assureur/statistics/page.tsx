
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
  BarChart3,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer
} from 'recharts';
import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getInsurerStats } from '@/services/insurerService';
import { Skeleton } from '@/components/ui/skeleton';

interface ChartData {
 barChartData: { location: string; saines: number; modérées: number; critiques: number }[];
 pieChartData: { name: string; value: number; fill: string }[];
}

const PIE_CHART_COLORS = {
  'Léger': '#22c55e',
  'Modéré': '#f97316',
  'Critique': '#ef4444',
};

export default function InsurerStatisticsPage() {
  const pathname = usePathname();
  const [user, loadingAuth] = useAuthState(auth);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndProcessData = async () => {
        setLoading(true);
        const { locationStats, overallStatusCount } = await getInsurerStats();

        // Process Bar Chart Data
        const barChartData = Object.entries(locationStats).map(([location, data]) => ({
            location,
            ...data
        }));

        // Process Pie Chart Data
        const pieChartData = Object.entries(overallStatusCount).map(([name, value]) => ({
          name: name,
          value,
          fill: PIE_CHART_COLORS[name as keyof typeof PIE_CHART_COLORS]
        })).filter(item => item.value > 0);
        
        setChartData({ barChartData, pieChartData });
        setLoading(false);
    };
    fetchAndProcessData();
  }, [user, loadingAuth]);

  return (
    <SidebarProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[auto_1fr]">
        <Sidebar className="hidden lg:flex lg:flex-col" collapsible="icon">
          <SidebarHeader>
            <Link href="/dashboard-assureur" className="flex items-center gap-2">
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
                <Link href="/dashboard-assureur" className="flex items-center gap-2 font-headline text-xl">
                  <Logo className="h-8 w-auto" />
                   <span className="hidden sm:inline">AgriSure AI - Espace Assureur</span>
                </Link>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1579621970588-a35d0e7ab952?q=80&w=100&h=100&fit=crop" alt="Assureur" data-ai-hint="insurance agent avatar"/>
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
                <DropdownMenuItem asChild>
                  <Link href="/login">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Se déconnecter</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95 space-y-8">
            <div className="max-w-7xl mx-auto">
                <Card>
                <CardHeader>
                    <CardTitle>Statistiques du Portefeuille</CardTitle>
                    <CardDescription>
                    Visualisez les risques et la santé globale des exploitations assurées.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-8 lg:grid-cols-2">
                    <div className='flex flex-col'>
                    <h3 className="font-semibold mb-4 text-center">Diagnostics par Localisation (Zones à Risque)</h3>
                        {loading ? (
                        <Skeleton className="w-full h-[300px]" />
                        ) : chartData && chartData.barChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData.barChartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis type="category" dataKey="location" width={80} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="saines" stackId="a" fill="#22c55e" name="Saines" />
                            <Bar dataKey="modérées" stackId="a" fill="#f97316" name="Modérées" />
                            <Bar dataKey="critiques" stackId="a" fill="#ef4444" name="Critiques" />
                            </BarChart>
                        </ResponsiveContainer>
                        ) : (
                        <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                            <p>Pas assez de données pour afficher ce graphique.</p>
                        </div>
                        )}
                    </div>
                    <div className='flex flex-col'>
                    <h3 className="font-semibold mb-4 text-center">Répartition Globale de la Santé</h3>
                        {loading ? (
                            <Skeleton className="w-full h-[300px]" />
                        ) : chartData && chartData.pieChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                data={chartData.pieChartData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                outerRadius={80}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                {chartData.pieChartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                        ) : (
                        <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                            <p>Pas assez de données pour afficher ce graphique.</p>
                        </div>
                        )}
                    </div>
                </CardContent>
                </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
