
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
  CheckCircle,
  AlertCircle,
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
  CardFooter,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useEffect, useState } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { getAnalysisHistory, type AnalysisHistoryItem } from '@/services/historyService';
import { Skeleton } from '@/components/ui/skeleton';

const insurancePlans = [
  {
    name: 'Couverture de Base',
    description: 'Protège contre les maladies courantes et les accidents mineurs.',
    price: '$25 / animal / an',
    features: ['Soins vétérinaires de base', 'Médicaments courants', 'Franchise de $50'],
    recommended: false,
  },
  {
    name: 'Protection Essentielle',
    description: 'Couverture complète pour les maladies graves, accidents et chirurgies.',
    price: '$60 / animal / an',
    features: ['Hospitalisation', 'Chirurgies', 'Analyses avancées', 'Assistance 24/7'],
    recommended: true,
  },
  {
    name: 'Sérénité Totale',
    description: 'La protection maximale incluant les soins préventifs et la mortalité.',
    price: '$95 / animal / an',
    features: ['Tous les avantages de l\'Essentielle', 'Soins préventifs', 'Garantie mortalité'],
    recommended: false,
  },
];

interface Claim {
  id: string;
  animalId: string;
  date: string;
  reason: string;
  status: 'Approuvée' | 'En attente';
  amount: string;
}

export default function InsurancePage() {
  const pathname = usePathname();
  const [user, loadingAuth] = useAuthState(auth);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [highRiskAnimal, setHighRiskAnimal] = useState<AnalysisHistoryItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInsuranceData = async () => {
      if(user) {
        setLoading(true);
        const history = await getAnalysisHistory(user.uid);
        
        // Find claims (insuranceTriggered = true)
        const triggeredClaims: Claim[] = history
          .filter(item => item.insuranceTriggered)
          .map((item, index) => ({
            id: `CLM-00${index + 1}`,
            animalId: item.animal,
            date: item.date,
            reason: `Diagnostic (${item.detectedRisks[0] || 'Critique'})`,
            status: 'Approuvée', // Mock status
            amount: '$150.00', // Mock amount
          }));
        setClaims(triggeredClaims);

        // Find the most recent high-risk animal that hasn't triggered insurance
        const highRisk = history.find(item => item.status === 'Critique' && !item.insuranceTriggered);
        setHighRiskAnimal(highRisk || null);
        
        setLoading(false);
      } else if (!loadingAuth) {
        setLoading(false);
      }
    };
    fetchInsuranceData();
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
                    <AvatarImage src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&h=100&fit=crop" alt="User avatar" data-ai-hint="user avatar"/>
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
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
             <div className="space-y-8 max-w-7xl mx-auto">
                {loading ? (
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-1/2" />
                            <Skeleton className="h-4 w-3/4 mt-2" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-16 w-full" />
                        </CardContent>
                    </Card>
                ) : highRiskAnimal && (
                <Card>
                    <CardHeader>
                        <CardTitle>Alerte d'Assurance</CardTitle>
                        <CardDescription>
                            Suite à la dernière analyse, un risque élevé a été détecté pour "{highRiskAnimal.animal}". Nous vous recommandons de souscrire une assurance adaptée.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Risque Élevé Détecté</AlertTitle>
                            <AlertDescription>
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <p>{highRiskAnimal.detectedRisks.join(', ')} sur "{highRiskAnimal.animal}".</p>
                            <Button size="sm">Souscrire au plan recommandé</Button>
                            </div>
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
                )}

                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {insurancePlans.map((plan) => (
                    <Card key={plan.name} className={`flex flex-col ${plan.recommended ? 'border-primary border-2 shadow-lg' : ''}`}>
                        {plan.recommended && <Badge className="w-fit self-start -mt-3 ml-4">Recommandé</Badge>}
                    <CardHeader>
                        <CardTitle>{plan.name}</CardTitle>
                        <CardDescription>{plan.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <ul className="space-y-2 text-sm">
                        {plan.features.map((feature) => (
                            <li key={feature} className="flex items-center">
                            <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                            {feature}
                            </li>
                        ))}
                        </ul>
                    </CardContent>
                    <CardFooter className="flex flex-col items-start gap-4">
                        <p className="text-2xl font-bold font-headline">{plan.price}</p>
                        <Button className="w-full" variant={plan.recommended ? 'default' : 'outline'}>
                        Choisir ce plan
                        </Button>
                    </CardFooter>
                    </Card>
                ))}
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Suivi des Réclamations</CardTitle>
                        <CardDescription>
                        Gérez et suivez l'état de vos réclamations d'assurance.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {loading ? (
                       <div className="space-y-4">
                         <Skeleton className="h-16 w-full" />
                         <Skeleton className="h-16 w-full" />
                       </div>
                    ) : claims.length > 0 ? (
                        <ul className="space-y-4">
                            {claims.map(claim => (
                                <li key={claim.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-4">
                                    <div>
                                        <p className="font-bold">{claim.id} - {claim.animalId}</p>
                                        <p className="text-sm text-muted-foreground">{claim.reason}</p>
                                    </div>
                                    <div className="text-left sm:text-right">
                                        <Badge variant={claim.status === 'Approuvée' ? 'default' : 'secondary'}>{claim.status}</Badge>
                                        <p className="font-semibold">{claim.amount}</p>
                                        <p className="text-sm text-muted-foreground">{claim.date}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center text-muted-foreground py-12">
                        <p>Aucune réclamation d'assurance n'a été déclenchée.</p>
                        <p className="text-sm">Les réclamations sont automatiquement créées lorsque l'IA détecte un problème critique.</p>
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
