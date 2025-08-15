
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
  UploadCloud,
  User,
  FileText,
  MapPin,
  Home,
  BarChart3,
  Loader2,
  Tag,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useEffect, useState, useCallback } from 'react';
import { getAnalysisHistory, type AnalysisHistoryItem } from '@/services/historyService';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { generateCertificatePdf } from '@/lib/pdfGenerator';
import { listAnimalForSale } from '@/services/marketplaceService';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';

interface TrackedItem {
  id: string;
  name: string;
  status: 'Léger' | 'Modéré' | 'Critique';
  lastEvent: string;
  lastEventDate: string;
  fullAnalysis: AnalysisHistoryItem;
  isForSale: boolean;
  price?: number;
}

const statusColors: { [key: string]: string } = {
  'Léger': 'bg-green-100 text-green-800',
  'Modéré': 'bg-orange-100 text-orange-800',
  'Critique': 'bg-red-100 text-red-800',
};

export default function AgriTrackingPage() {
  const pathname = usePathname();
  const [user, loadingAuth] = useAuthState(auth);
  const [trackingData, setTrackingData] = useState<TrackedItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const { toast } = useToast();
  const [price, setPrice] = useState('');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  const fetchTrackingData = useCallback(async () => {
      if (user) {
        setLoadingData(true);
        const history = await getAnalysisHistory(user.uid);
        
        const latestAnalyses = new Map<string, AnalysisHistoryItem>();
        for (const item of history) {
          if (!latestAnalyses.has(item.animal)) {
            latestAnalyses.set(item.animal, item);
          }
        }
        
        const trackedItems: TrackedItem[] = Array.from(latestAnalyses.values()).map(item => ({
            id: item.id,
            name: item.animal,
            status: item.status,
            lastEvent: `Analyse (${item.status})`,
            lastEventDate: item.date,
            fullAnalysis: item,
            isForSale: item.forSale || false,
            price: item.price,
        }));

        setTrackingData(trackedItems);
        setLoadingData(false);
      } else if (!loadingAuth) {
        setLoadingData(false);
      }
  }, [user, loadingAuth]);

  useEffect(() => {
    fetchTrackingData();
  }, [fetchTrackingData]);
  
  const handleListForSale = async () => {
    if (!selectedItemId || !price) {
        toast({ title: "Erreur", description: "Veuillez entrer un prix.", variant: "destructive" });
        return;
    }
    try {
        await listAnimalForSale(selectedItemId, parseFloat(price));
        toast({ title: "Succès", description: "L'animal a été mis en vente." });
        setPrice('');
        setSelectedItemId(null);
        fetchTrackingData(); // Refresh data
    } catch (error) {
        toast({ title: "Erreur", description: "Impossible de mettre l'animal en vente.", variant: "destructive" });
    }
  };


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
             <div className="space-y-8">
                <Card>
                <CardHeader>
                    <CardTitle>Agri-Tracking</CardTitle>
                    <CardDescription>
                    Suivi de la traçabilité, de la santé et de l'historique de chaque animal ou culture.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loadingAuth || loadingData ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Dernier Événement</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                              <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                              <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                              <TableCell className="text-right space-x-2">
                                <Skeleton className="h-8 w-24 inline-block" />
                                <Skeleton className="h-8 w-32 inline-block" />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    ) : trackingData.length === 0 ? (
                    <div className="text-center text-muted-foreground py-12">
                        <p>Aucun animal ou culture suivi.</p>
                        <p className="text-sm">Commencez par <Link href="/upload" className="text-primary underline">réaliser une analyse</Link>.</p>
                    </div>
                    ) : (
                    <div className="overflow-x-auto">
                        <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>ID</TableHead>
                            <TableHead>Statut</TableHead>
                            <TableHead>Dernier Événement</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {trackingData.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium">{item.name}</TableCell>
                                <TableCell>
                                <Badge className={statusColors[item.status]}>
                                    {item.status}
                                </Badge>
                                </TableCell>
                                <TableCell>{item.lastEvent}</TableCell>
                                <TableCell>{item.lastEventDate}</TableCell>
                                <TableCell className="text-right space-x-2">
                                <Button variant="outline" size="sm" onClick={() => generateCertificatePdf(item.fullAnalysis)}>
                                        <FileText className="mr-2 h-4 w-4" />
                                        Certificat
                                    </Button>
                                    {item.isForSale ? (
                                        <Badge variant="secondary"><Tag className="mr-2 h-4 w-4" />En vente (${item.price})</Badge>
                                    ) : (
                                        <AlertDialog onOpenChange={(open) => !open && setSelectedItemId(null)}>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="default" size="sm" onClick={() => setSelectedItemId(item.id)}>
                                                    <Tag className="mr-2 h-4 w-4" />
                                                    Mettre en vente
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                <AlertDialogTitle>Mettre en vente "{item.name}"</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Fixez un prix pour mettre cet animal sur le marché. Seuls les animaux avec un statut "Léger" sont recommandés à la vente.
                                                </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <div className="grid gap-4 py-4">
                                                    <div className="grid grid-cols-4 items-center gap-4">
                                                        <Label htmlFor="price" className="text-right">
                                                        Prix ($)
                                                        </Label>
                                                        <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="col-span-3" />
                                                    </div>
                                                </div>
                                                <AlertDialogFooter>
                                                <AlertDialogCancel onClick={() => setPrice('')}>Annuler</AlertDialogCancel>
                                                <AlertDialogAction onClick={handleListForSale} disabled={!price}>Confirmer la mise en vente</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    )}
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
