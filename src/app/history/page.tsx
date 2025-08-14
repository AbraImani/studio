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
  FileDown,
  ChevronDown,
  BarChart3,
  Home,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Badge } from '@/components/ui/badge';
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
import Image from 'next/image';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const analysisHistory = [
  {
    id: 'REP-001',
    date: '2024-07-15',
    animal: 'Bessie',
    image: 'https://placehold.co/600x400.png',
    summary: 'Signes de déshydratation et légère léthargie.',
    status: 'Modéré',
    urgency: 'Recommandée',
    recommendations: 'Augmenter l\'apport en eau, surveiller l\'appétit.',
    recurring: true,
  },
  {
    id: 'REP-002',
    date: '2024-07-01',
    animal: 'Bessie',
    image: 'https://placehold.co/600x400.png',
    summary: 'Comportement normal, aucun signe de maladie.',
    status: 'Léger',
    urgency: 'Non urgente',
    recommendations: 'Continuer le suivi régulier.',
    recurring: false,
  },
  {
    id: 'REP-003',
    date: '2024-06-20',
    animal: 'Clara the Cow',
    image: 'https://placehold.co/600x400.png',
    summary: 'Infestation potentielle d\'acariens détectée.',
    status: 'Critique',
    urgency: 'Urgente',
    recommendations: 'Consultation vétérinaire immédiate pour traitement.',
    recurring: false,
  },
];

const chartData = [
  { name: 'Jan', Bessie: 2, Clara: 1 },
  { name: 'Fév', Bessie: 1, Clara: 1 },
  { name: 'Mar', Bessie: 1, Clara: 2 },
  { name: 'Avr', Bessie: 2, Clara: 1 },
  { name: 'Mai', Bessie: 1, Clara: 3 },
  { name: 'Juin', Bessie: 2, Clara: 3 },
  { name: 'Juil', Bessie: 3, Clara: 1 },
];

const statusColors: { [key: string]: string } = {
  Léger: 'bg-green-100 text-green-800',
  Modéré: 'bg-orange-100 text-orange-800',
  Critique: 'bg-red-100 text-red-800',
};

export default function HistoryPage() {
  const pathname = usePathname();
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
                    <AvatarImage src="https://placehold.co/100x100.png" alt="@farmer" data-ai-hint="farmer avatar" />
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
                  <CardTitle>Historique d'Analyse</CardTitle>
                  <CardDescription>
                    Consultez, suivez et exportez les rapports de santé passés.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    {analysisHistory.map((item) => (
                      <AccordionItem value={item.id} key={item.id}>
                        <AccordionTrigger>
                          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full pr-4 gap-2">
                            <div className='flex items-center gap-4'>
                                <span className="font-bold">{item.id}</span>
                                <span className="text-muted-foreground hidden md:inline">{item.animal}</span>
                            </div>
                            <div className='flex items-center gap-2 sm:gap-4'>
                                <Badge className={statusColors[item.status]}>
                                {item.status}
                                </Badge>
                                <span className="text-sm text-muted-foreground">{item.date}</span>
                                {item.recurring && <Badge variant="destructive">Récurrent</Badge>}
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-4">
                             <div className="md:col-span-1">
                                <Image
                                    src={item.image}
                                    alt={`Analyse de ${item.animal}`}
                                    width={400}
                                    height={300}
                                    className="rounded-lg object-cover w-full"
                                    data-ai-hint="animal analysis"
                                />
                             </div>
                             <div className='md:col-span-2 space-y-3'>
                                <p><span className='font-semibold'>Animal:</span> {item.animal}</p>
                                <p><span className='font-semibold'>Résumé :</span> {item.summary}</p>
                                <p><span className='font-semibold'>Recommandations :</span> {item.recommendations}</p>
                                <p><span className='font-semibold'>Urgence :</span> {item.urgency}</p>
                                <Button variant="outline" size="sm">
                                    <FileDown className="mr-2 h-4 w-4" />
                                    Télécharger le rapport
                                </Button>
                             </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Évolution de la Santé</CardTitle>
                  <CardDescription>
                    Graphique illustrant la gravité des diagnostics dans le temps. (1: Léger, 2: Modéré, 3: Critique)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="w-full h-[300px]">
                    <ResponsiveContainer>
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 4]} ticks={[1, 2, 3]} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Bessie" stroke="#8884d8" />
                        <Line type="monotone" dataKey="Clara" stroke="#82ca9d" />
                      </LineChart>
                    </ResponsiveContainer>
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
