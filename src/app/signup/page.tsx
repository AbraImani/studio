
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { auth, db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  name: z.string().min(2, {
    message: 'Le nom doit contenir au moins 2 caractères.',
  }),
  email: z.string().email({
    message: 'Veuillez saisir une adresse e-mail valide.',
  }),
  phone: z.string().min(10, {
    message: 'Veuillez saisir un numéro de téléphone valide.',
  }),
  password: z.string().min(8, {
    message: 'Le mot de passe doit contenir au moins 8 caractères.',
  }),
  role: z.enum(['farmer', 'insurer', 'buyer'], {
    required_error: 'Vous devez sélectionner un rôle.',
  }),
  // Champs conditionnels pour l'éleveur
  typeElevage: z.string().optional(),
  nombreAnimaux: z.string().optional(), // Using string for easier form handling, will be number in DB
  localisation: z.string().optional(),
}).refine((data) => {
    if (data.role === 'farmer') {
      return !!data.typeElevage && !!data.nombreAnimaux && !!data.localisation;
    }
    return true;
  }, {
    message: "Veuillez remplir tous les champs spécifiques à l'agriculteur.",
    path: ['typeElevage'], // You can specify a path to show error, or handle it globally
  });

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      typeElevage: '',
      nombreAnimaux: '',
      localisation: '',
    },
  });

  const role = form.watch('role');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      // Prepare user data for Firestore
      const userData: any = {
        uid: user.uid,
        name: values.name,
        email: values.email,
        phone: values.phone,
        role: values.role,
        createdAt: new Date(),
      };

      if (values.role === 'farmer') {
        userData.typeElevage = values.typeElevage;
        userData.nombreAnimaux = Number(values.nombreAnimaux) || 0;
        userData.localisation = values.localisation;
      }
      
      // TODO: Add specific fields for insurer and buyer later

      // Store user information in Firestore
      await setDoc(doc(db, "users", user.uid), userData);

      toast({
        title: 'Compte créé avec succès !',
        description: "Vous allez être redirigé vers la page de connexion.",
      });

      router.push('/login');
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        title: 'Erreur d\'inscription',
        description: error.message.includes('auth/email-already-in-use')
          ? 'Cet email est déjà utilisé. Veuillez en choisir un autre.'
          : 'Une erreur est survenue. Veuillez réessayer.',
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center">
            <Logo className="h-12 w-auto" />
          </div>
          <CardTitle className="font-headline text-3xl">Créer un compte</CardTitle>
          <CardDescription>
            Rejoignez AgriSure AI pour commencer le suivi de votre exploitation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom complet</FormLabel>
                        <FormControl>
                          <Input placeholder="Jean Dupont" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Numéro de téléphone</FormLabel>
                        <FormControl>
                          <Input placeholder="+33 6 12 34 56 78" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="jean.dupont@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mot de passe</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Je suis un...</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionnez votre rôle" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="farmer">Agriculteur / Éleveur</SelectItem>
                        <SelectItem value="insurer">Assureur</SelectItem>
                        <SelectItem value="buyer">Acheteur</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {role === 'farmer' && (
                <div className="space-y-4 border-t pt-4 mt-4 animate-in fade-in-50">
                    <FormField
                        control={form.control}
                        name="typeElevage"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Type d'élevage</FormLabel>
                            <FormControl>
                            <Input placeholder="Bovins laitiers, Ovins, etc." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="nombreAnimaux"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nombre d'animaux</FormLabel>
                                <FormControl>
                                <Input type="number" placeholder="ex: 150" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="localisation"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Localisation</FormLabel>
                                <FormControl>
                                <Input placeholder="Ville, Pays" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                </div>
              )}
              <Button type="submit" className="w-full !mt-6" disabled={form.formState.isSubmitting}>
                 {form.formState.isSubmitting ? 'Création du compte...' : 'Créer un compte'}
              </Button>
            </form>
          </Form>
          <div className="mt-4 text-center text-sm">
            Vous avez déjà un compte ?{' '}
            <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
              Se connecter
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
