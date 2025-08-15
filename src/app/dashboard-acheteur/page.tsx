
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
  Tag,
  HeartPulse,
  MapPin,
  FileText,
  Mail,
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
import { useEffect, useState } from 'react';
import type { ForSaleAnimal } from '@/services/marketplaceService';
import { getAnimalsForSale } from '@/services/marketplaceService';
import { Badge } from '@/components/ui/badge';
import { generateCertificatePdf } from '@/lib/pdfGenerator';
import { Skeleton } from '@/components/ui/skeleton';


const statusColors: { [key: string]: string } = {
  'Léger': 'bg-green-100 text-green-800',
  'Modéré': 'bg-orange-100 text-orange-800',
  'Critique': 'bg-red-100 text-red-800',
};

export default function AcheteurDashboardPage() {
    const [user, loadingAuth] = useAuthState(auth);
    const [animals, setAnimals] = useState<ForSaleAnimal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchAnimals() {
            setLoading(true);
            const animalsForSale = await getAnimalsForSale();
            setAnimals(animalsForSale);
            setLoading(false);
        }
        fetchAnimals();
    }, []);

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
            <Link href="/dashboard-acheteur" className="flex items-center gap-2">
              <Logo className="h-8 w-auto" />
              <span className="font-headline text-xl text-primary-foreground">
                AgriSure AI
              </span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="p-2">
            <SidebarMenu>
               <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={true} tooltip="Marché">
                  <Link href="/dashboard-acheteur">
                    <LayoutGrid />
                    <span>Marché</span>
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
                <Link href="/dashboard-acheteur" className="flex items-center gap-2 font-headline text-xl">
                  <Logo className="h-8 w-auto" />
                   <span className="hidden sm:inline">AgriSure AI - Espace Acheteur</span>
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
          <main className="flex-1 p-4 md:p-6 lg:p-8 bg-background/95">
           <div className="max-w-7xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Marché des Animaux Certifiés</CardTitle>
                <CardDescription>
                  Parcourez les animaux avec un certificat de santé vérifié par IA.
                </CardDescription>
              </CardHeader>
              <CardContent>
                 {loading ? (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Animal</TableHead>
                                <TableHead>Statut de Santé</TableHead>
                                <TableHead>Localisation</TableHead>
                                <TableHead className="text-right">Prix</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                           {[...Array(5)].map((_, i) => (
                             <TableRow key={i}>
                               <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                               <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                               <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                               <TableCell className="text-right"><Skeleton className="h-4 w-12 inline-block" /></TableCell>
                               <TableCell className="text-right space-x-2">
                                 <Skeleton className="h-8 w-24 inline-block" />
                                 <Skeleton className="h-8 w-24 inline-block" />
                               </TableCell>
                             </TableRow>
                           ))}
                        </TableBody>
                    </Table>
                 ) : animals.length === 0 ? (
                    <div className="text-center text-muted-foreground py-12">
                        <p>Aucun animal n'est actuellement en vente.</p>
                        <p className="text-sm">Revenez plus tard pour découvrir de nouvelles offres.</p>
                    </div>
                 ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Animal</TableHead>
                                    <TableHead><HeartPulse className="inline-block mr-2 h-4 w-4" />Statut de Santé</TableHead>
                                    <TableHead><MapPin className="inline-block mr-2 h-4 w-4" />Localisation</TableHead>
                                    <TableHead className="text-right"><Tag className="inline-block mr-2 h-4 w-4" />Prix</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {animals.map(animal => (
                                    <TableRow key={animal.id}>
                                        <TableCell className="font-medium">{animal.animal}</TableCell>
                                        <TableCell>
                                            <Badge className={statusColors[animal.status]}>
                                                {animal.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{animal.farmerLocation}</TableCell>
                                        <TableCell className="text-right font-semibold">${animal.price}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button variant="outline" size="sm" onClick={() => generateCertificatePdf(animal)}>
                                                <FileText className="mr-2 h-4 w-4" />
                                                Rapport
                                            </Button>
                                            <Button asChild variant="default" size="sm">
                                                <a href={`mailto:${animal.farmerEmail}?subject=Intérêt pour votre animal: ${animal.animal}`}>
                                                    <Mail className="mr-2 h-4 w-4" />
                                                    Contacter
                                                </a>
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
