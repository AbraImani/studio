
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
  History,
  LifeBuoy,
  LogOut,
  PanelLeft,
  Settings,
  ShieldCheck,
  Tractor,
  UploadCloud,
  User,
  BarChart3,
  Home,
  Loader2,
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
import { getAnalysisHistory, type AnalysisHistoryItem } from '@/services/historyService';
import { format, subMonths } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface ChartData {
 barChartData: { month: string; saines: number; modérées: number; critiques: number }[];
 pieChartData: { name: string; value: number; fill: string }[];
}

const PIE_CHART_COLORS = {
  'Léger': '#22c55e',
  'Modéré': '#f97316',
  'Critique': '#ef4444',
};

export default function StatisticsPage() {
  const pathname = usePathname();
  const [user, loadingAuth] = useAuthState(auth);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAndProcessData = async () => {
      if(user) {
        setLoading(true);
        const history = await getAnalysisHistory(user.uid);

        // Process Bar Chart Data
        const monthlyData: { [key: string]: { saines: number; modérées: number; critiques: number } } = {};
        history.forEach(item => {
          const month = format(new Date(item.date), 'MMM yyyy');
          if (!monthlyData[month]) {
            monthlyData[month] = { saines: 0, modérées: 0, critiques: 0 };
          }
          if(item.status === 'Léger') monthlyData[month].saines++;
          if(item.status === 'Modéré') monthlyData[month].modérées++;
          if(item.status === 'Critique') monthlyData[month].critiques++;
        });

        const barChartData = [];
        for (let i = 5; i >= 0; i--) {
          const d = subMonths(new Date(), i);
          const monthName = format(d, 'MMM yyyy');
          const monthLabel = format(d, 'MMM');
          barChartData.push({
            month: monthLabel,
            ...(monthlyData[monthName] || { saines: 0, modérées: 0, critiques: 0 })
          });
        }

        // Process Pie Chart Data
        const pieData: { [key: string]: number } = { 'Léger': 0, 'Modéré': 0, 'Critique': 0 };
        history.forEach(item => {
          if (pieData[item.status] !== undefined) {
            pieData[item.status]++;
          }
        });
        
        const pieChartData = Object.entries(pieData).map(([name, value]) => ({
          name: name,
          value,
          fill: PIE_CHART_COLORS[name as keyof typeof PIE_CHART_COLORS]
        })).filter(item => item.value > 0);
        
        setChartData({ barChartData, pieChartData });
        setLoading(false);
      } else if (!loadingAuth) {
        setLoading(false);
      }
    };
    fetchAndProcessData();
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
                    <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&h=100&fit=crop" alt="@farmer" data-ai-hint="farmer avatar"/>
                    <AvatarFallback>F</AvatarFallback>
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
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
             <div className="space-y-8">
                <Card>
                <CardHeader>
                    <CardTitle>Statistiques d'Analyse</CardTitle>
                    <CardDescription>
                    Visualisez la santé de votre troupeau au fil du temps.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-8 lg:grid-cols-2">
                    <div className='flex flex-col'>
                    <h3 className="font-semibold mb-4 text-center">Diagnostics Mensuels</h3>
                        {loading ? (
                        <div className="flex items-center justify-center h-[300px]">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                        ) : chartData && chartData.barChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData.barChartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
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
                        <div className="flex items-center justify-center h-[300px]">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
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
