
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { signInWithEmailAndPassword } from 'firebase/auth';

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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { auth } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { getUserProfile } from '@/services/userService';

const formSchema = z.object({
  email: z.string().email({
    message: 'Veuillez saisir une adresse e-mail valide.',
  }),
  password: z.string().min(1, {
    message: 'Le mot de passe est requis.',
  }),
});

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
      const user = userCredential.user;

      const userProfile = await getUserProfile(user.uid);

      toast({
        title: 'Connexion réussie',
        description: 'Bienvenue sur votre tableau de bord.',
      });

      if (userProfile) {
        switch (userProfile.role) {
          case 'farmer':
            router.push('/dashboard');
            break;
          case 'insurer':
            router.push('/dashboard-assureur');
            break;
          case 'buyer':
            router.push('/dashboard-acheteur');
            break;
          default:
            router.push('/dashboard'); // Fallback
        }
      } else {
         router.push('/dashboard'); // Fallback if profile not found
      }

    } catch (error: any) {
      console.error('Authentication error:', error);
      toast({
        title: 'Erreur de connexion',
        description: "L'email ou le mot de passe est incorrect. Veuillez réessayer.",
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 text-center">
            <div className="flex justify-center">
                <Logo className="h-12 w-auto" />
            </div>
          <CardTitle className="font-headline text-3xl">Ravi de vous revoir</CardTitle>
          <CardDescription>
            Entrez vos identifiants pour accéder à votre compte
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="agriculteur@example.com" {...field} />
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
                     <div className="text-right">
                      <Link
                        href="#"
                        className="text-sm text-muted-foreground hover:text-primary"
                      >
                        Mot de passe oublié ?
                      </Link>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full !mt-6" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
              </Button>
            </form>
          </Form>
           <div className="mt-4 text-center text-sm">
            Vous n'avez pas de compte ?{' '}
            <Link href="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
              S'inscrire
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
