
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
  ArrowLeft,
  FileDown,
  BarChart3,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useEffect, useState } from 'react';
import { getFarmerDetails, type FarmerDetails } from '@/services/insurerService';
import { useParams, useRouter, usePathname } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { generateCertificatePdf } from '@/lib/pdfGenerator';
import { Skeleton } from '@/components/ui/skeleton';

const statusColors: { [key: string]: string } = {
  Léger: 'bg-green-100 text-green-800',
  Modéré: 'bg-orange-100 text-orange-800',
  Critique: 'bg-red-100 text-red-800',
};

export default function FarmerDetailPage() {
    const [user, loadingAuth] = useAuthState(auth);
    const [farmerDetails, setFarmerDetails] = useState<FarmerDetails | null>(null);
    const [loadingData, setLoadingData] = useState(true);
    const params = useParams();
    const router = useRouter();
    const pathname = usePathname();
    const uid = params.uid as string;

    useEffect(() => {
        async function fetchDetails() {
            if (uid) {
                setLoadingData(true);
                const details = await getFarmerDetails(uid);
                setFarmerDetails(details);
                setLoadingData(false);
            }
        }
        fetchDetails();
    }, [uid]);

    const getInitials = (name: string) => {
        if (!name) return '';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }

    if (loadingAuth || loadingData) {
        return (
          <div className="flex min-h-screen items-center justify-center">
            <Loader2 className="h-16 w-16 animate-spin" />
          </div>
        );
    }
    
    if (!farmerDetails) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p>Impossible de charger les détails de l'agriculteur.</p>
            </div>
        )
    }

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
                <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard-assureur')} tooltip="Tableau de bord">
                  <Link href="/dashboard-assureur">
                    <LayoutGrid />
                    <span>Tableau de bord</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname.startsWith('/dashboard-assureur/statistics')} tooltip="Statistiques">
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
                 <Button variant="outline" size="sm" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour
                </Button>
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
            <Card>
              <CardHeader className="flex flex-row items-center gap-4">
                 <Avatar className="h-16 w-16">
                    <AvatarImage src={undefined} alt={farmerDetails.profile.name}/>
                    <AvatarFallback>{getInitials(farmerDetails.profile.name)}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-3xl">{farmerDetails.profile.name}</CardTitle>
                    <CardDescription>{farmerDetails.profile.email} - {farmerDetails.profile.phone}</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div><span className="font-semibold">Type d'élevage :</span> {farmerDetails.profile.typeElevage || 'N/A'}</div>
                    <div><span className="font-semibold">Nombre d'animaux :</span> {farmerDetails.profile.nombreAnimaux || 'N/A'}</div>
                    <div><span className="font-semibold">Localisation :</span> {farmerDetails.profile.localisation || 'N/A'}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Historique des Analyses</CardTitle>
                    <CardDescription>
                        Consultez l'historique complet des analyses pour cet agriculteur.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                 {farmerDetails.history.length === 0 ? (
                    <div className="text-center text-muted-foreground py-12">
                      <p>Aucun historique d'analyse trouvé pour cet agriculteur.</p>
                    </div>
                  ) : (
                    <Accordion type="single" collapsible className="w-full">
                      {farmerDetails.history.map((item) => (
                        <AccordionItem value={item.id} key={item.id}>
                          <AccordionTrigger>
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between w-full pr-4 gap-2">
                              <div className='flex items-center gap-4'>
                                  <span className="font-bold">{item.animal}</span>
                                  <span className="text-muted-foreground hidden md:inline">{item.id}</span>
                              </div>
                              <div className='flex items-center gap-2 sm:gap-4'>
                                  <Badge className={statusColors[item.status]}>
                                  {item.status}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">{item.date}</span>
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
                                  <Button variant="outline" size="sm" onClick={() => generateCertificatePdf(item)}>
                                      <FileDown className="mr-2 h-4 w-4" />
                                      Télécharger le rapport
                                  </Button>
                              </div>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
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
