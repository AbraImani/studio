
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
  LifeBuoy,
  LogOut,
  Settings,
  ShieldCheck,
  Tractor,
  User,
  History,
  UploadCloud,
  PanelLeft,
  BarChart3,
  Home,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { Logo } from '@/components/logo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import React, { useEffect, useState, useMemo } from 'react';
import { getAnalysisHistory, type AnalysisHistoryItem } from '@/services/historyService';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { format, subMonths, startOfMonth } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';


const statusColors: { [key: string]: string } = {
  Léger: 'bg-green-100 text-green-800',
  Modéré: 'bg-orange-100 text-orange-800',
  Critique: 'bg-red-100 text-red-800',
};

interface Stats {
  totalAnalyses: number;
  sains: number;
  pourcentageSains: number;
  alertesActives: number;
  chartData: { name: string; Analyses: number; Saines: number; Malades: number }[];
}

export default function DashboardPage() {
  const pathname = usePathname();
  const [user, loadingAuth] = useAuthState(auth);
  const [latestAnalyses, setLatestAnalyses] = useState<AnalysisHistoryItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalyses = async () => {
      if (user) {
        setLoading(true);
        try {
          const history = await getAnalysisHistory(user.uid);
          
          // Latest analyses
          setLatestAnalyses(history.slice(0, 3));

          // Calculate stats
          const totalAnalyses = history.length;
          const sains = history.filter(item => item.status === 'Léger').length;
          const pourcentageSains = totalAnalyses > 0 ? Math.round((sains / totalAnalyses) * 100) : 0;
          const alertesActives = history.filter(item => item.status === 'Critique').length;

          // Process chart data
          const monthlyData: { [key: string]: { Analyses: number; Saines: number; Malades: number } } = {};
          
          history.forEach(item => {
            const month = format(new Date(item.date), 'MMM');
            if (!monthlyData[month]) {
              monthlyData[month] = { Analyses: 0, Saines: 0, Malades: 0 };
            }
            monthlyData[month].Analyses++;
            if (item.status === 'Léger') {
              monthlyData[month].Saines++;
            } else {
              monthlyData[month].Malades++;
            }
          });

          // Create chart data for the last 6 months
          const chartData = [];
          for (let i = 5; i >= 0; i--) {
            const d = subMonths(new Date(), i);
            const monthName = format(d, 'MMM');
            chartData.push({
              name: monthName,
              ... (monthlyData[monthName] || { Analyses: 0, Saines: 0, Malades: 0 })
            });
          }
          
          setStats({ totalAnalyses, sains, pourcentageSains, alertesActives, chartData });

        } catch (error) {
          console.error("Failed to fetch latest analyses", error);
        } finally {
          setLoading(false);
        }
      } else if (!loadingAuth) {
        setLoading(false);
      }
    };

    fetchAnalyses();
  }, [user, loadingAuth]);


  return (
    <SidebarProvider>
      <div className="min-h-screen lg:grid lg:grid-cols-[auto_1fr]">
        <Sidebar className="hidden lg:flex lg:flex-col" collapsible="icon">
          <SidebarHeader>
            <Link href="/dashboard" className="flex items-center gap-2">
              <Logo className="h-8 w-auto" />
              <span className="font-headline text-xl text-primary-foreground">
                AgriSure AI
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard'} tooltip="Dashboard">
                  <Link href="/dashboard">
                    <Home />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/upload'} tooltip="Upload & Analysis">
                  <Link href="/upload">
                    <UploadCloud />
                    <span>Upload & Analysis</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/history'} tooltip="History">
                   <Link href="/history">
                    <History />
                    <span>History</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
                <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/dashboard/statistics'} tooltip="Statistics">
                   <Link href="/dashboard/statistics">
                    <BarChart3 />
                    <span>Statistics</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/agri-tracking'} tooltip="Agri-Tracking">
                  <Link href="/agri-tracking">
                    <ShieldCheck />
                    <span>Agri-Tracking</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === '/insurance'} tooltip="Insurance">
                  <Link href="/insurance">
                    <LifeBuoy />
                    <span>Insurance</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-2">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link href="/dashboard/settings">
                    <Settings />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Logout">
                  <Link href="/login">
                    <LogOut />
                    <span>Logout</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarTrigger asChild>
                  <SidebarMenuButton tooltip="Collapse menu">
                    <PanelLeft />
                    <span>Collapse menu</span>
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
                <Link href="/dashboard" className="flex items-center gap-2 font-headline text-xl">
                  <Logo className="h-8 w-auto" />
                  <span className="hidden sm:inline">AgriSure AI</span>
                </Link>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&h=100&fit=crop" alt="User avatar" data-ai-hint="user avatar" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/login">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95 space-y-8">
             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Analyses Totales</CardTitle>
                        <Tractor className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stats?.totalAnalyses}</div>}
                        <p className="text-xs text-muted-foreground">Total sur la période</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Animaux Sains</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-500" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{stats?.sains}</div>}
                        {loading ? <Skeleton className="h-4 w-24" /> : <p className="text-xs text-muted-foreground">{`${stats?.pourcentageSains}% du total`}</p>}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Alertes Actives</CardTitle>
                        <AlertCircle className="h-4 w-4 text-red-500" />
                    </CardHeader>
                    <CardContent>
                        {loading ? <Skeleton className="h-8 w-8" /> : <div className="text-2xl font-bold">{stats?.alertesActives}</div>}
                        <p className="text-xs text-muted-foreground">Diagnostics "Critique"</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Taux de Réussite</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">99.2%</div>
                        <p className="text-xs text-muted-foreground">Fiabilité de l'IA</p>
                    </CardContent>
                </Card>
             </div>
             
             <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[2fr_3fr]">
                <Card>
                  <CardHeader>
                    <CardTitle>Dernières Analyses</CardTitle>
                    <CardDescription>
                      Voici les derniers rapports de santé générés.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loading || loadingAuth ? (
                      <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ) : latestAnalyses.length === 0 ? (
                      <div className="text-center text-muted-foreground py-12">
                         <p>Aucune analyse trouvée.</p>
                         <p className="text-sm">Commencez par <Link href="/upload" className="text-primary underline">télécharger un média</Link>.</p>
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Animal/Culture</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Date</TableHead>
                             <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {latestAnalyses.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{item.animal}</TableCell>
                              <TableCell>
                                <Badge className={statusColors[item.status] || ''}>
                                  {item.status}
                                </Badge>
                              </TableCell>
                              <TableCell>{item.date}</TableCell>
                              <TableCell className="text-right">
                                  <Button variant="outline" size="sm" asChild>
                                      <Link href={`/history#${item.id}`}>Voir</Link>
                                  </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
                <Card>
                <CardHeader>
                  <CardTitle>Évolution des Analyses</CardTitle>
                  <CardDescription>
                    Suivi mensuel du nombre d'analyses et de leur état.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[300px]">
                     {loading ? (
                        <div className="flex items-center justify-center h-full">
                           <Skeleton className="w-full h-full" />
                        </div>
                      ) : (
                        <ResponsiveContainer>
                          <LineChart data={stats?.chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="Analyses" stroke="#8884d8" />
                            <Line type="monotone" dataKey="Saines" stroke="#82ca9d" />
                             <Line type="monotone" dataKey="Malades" stroke="#ff4d4d" />
                          </LineChart>
                        </ResponsiveContainer>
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
