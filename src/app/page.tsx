
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Logo } from '@/components/logo';
import Image from 'next/image';
import { CheckCircle, Users, Shield, TrendingUp, Tractor, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-8 w-auto" />
            <span className="font-bold font-headline sm:inline-block text-xl">
              AgriSure AI
            </span>
          </Link>
          <nav className="flex-1 items-center space-x-6 text-sm font-medium hidden md:flex">
            <Link href="#features">Fonctionnalités</Link>
            <Link href="#avantages">Avantages</Link>
            <Link href="#faq">FAQ</Link>
            <Link href="#">Contact</Link>
          </nav>
          <div className="flex flex-1 items-center justify-end space-x-4">
            <Button asChild variant="ghost">
              <Link href="/login">Connexion</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">S'inscrire</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16">
              <div className="flex flex-col justify-center space-y-4">
                <h1 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                  L'IA au service de votre agriculture.
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  AgriSure AI offre un diagnostic rapide et un suivi de santé précis pour vos animaux et cultures. Assurez la traçabilité et la valeur de votre production grâce à notre technologie de pointe.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button size="lg" asChild>
                    <Link href="/signup">Commencer gratuitement</Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/login">Voir la démo</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://b843437.smushcdn.com/843437/wp-content/uploads/2022/08/Digital-Agriculture-in-Africa-696x453.jpg?lossy=2&strip=1&webp=1"
                width="600"
                height="400"
                alt="Hero"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover"
                data-ai-hint="happy farmer technology"
              />
            </div>
          </div>
        </section>

        <section id="features" className="py-12 md:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary">Fonctionnalités Clés</div>
                <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-5xl">Une plateforme, trois services.</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Notre technologie d'analyse par IA permet un diagnostic fiable pour les éleveurs, une vérification sécurisée pour les assureurs et un contrôle qualité pour les acheteurs.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Tractor className="h-6 w-6 text-primary" /> Éleveurs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <p>Diagnostic rapide des maladies et suivi de santé simplifié pour optimiser votre production.</p>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        <li>Détection précoce des problèmes</li>
                        <li>Recommandations personnalisées</li>
                        <li>Historique de santé complet</li>
                    </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                   <CardTitle className="flex items-center gap-2"><Shield className="h-6 w-6 text-primary" /> Assureurs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                   <p>Vérification fiable et traçabilité pour réduire les risques et la fraude.</p>
                   <ul className="list-disc pl-5 text-muted-foreground">
                        <li>Identification unique par IA</li>
                        <li>Rapports de santé certifiés</li>
                        <li>Alertes en temps réel</li>
                    </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Users className="h-6 w-6 text-primary" /> Acheteurs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                    <p>Contrôlez l'état de santé et l'origine des animaux avant chaque transaction.</p>
                    <ul className="list-disc pl-5 text-muted-foreground">
                        <li>Certificats de traçabilité</li>
                        <li>Transparence totale</li>
                        <li>Transactions sécurisées</li>
                    </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        
        <section id="avantages" className="py-12 md:py-24">
            <div className="container px-4 md:px-6">
                <div className="grid gap-10 lg:grid-cols-2">
                    <div>
                         <div className="inline-block rounded-lg bg-primary/10 px-3 py-1 text-sm text-primary">Avantages</div>
                        <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl mt-2">Optimisez votre activité agricole</h2>
                        <p className="mt-4 text-muted-foreground">
                           Découvrez comment AgriSure AI transforme la gestion de votre exploitation avec des outils puissants et intuitifs.
                        </p>
                        <ul className="mt-6 space-y-4">
                            <li className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 mt-1 text-primary" />
                                <div>
                                    <h3 className="font-semibold">Diagnostic Instantané</h3>
                                    <p className="text-muted-foreground">Obtenez des rapports de santé en quelques secondes grâce à notre IA.</p>
                                </div>
                            </li>
                             <li className="flex items-start gap-3">
                                <TrendingUp className="h-5 w-5 mt-1 text-primary" />
                                <div>
                                    <h3 className="font-semibold">Augmentation de la Rentabilité</h3>
                                    <p className="text-muted-foreground">Réduisez les pertes et améliorez la productivité de votre troupeau.</p>
                                </div>
                            </li>
                             <li className="flex items-start gap-3">
                                <ShieldCheck className="h-5 w-5 mt-1 text-primary" />
                                <div>
                                    <h3 className="font-semibold">Confiance et Transparence</h3>
                                    <p className="text-muted-foreground">Des données fiables pour toutes les parties prenantes du secteur.</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                     <Image
                        src="https://www.wearetech.africa/media/k2/items/cache/274fde33cc7cf90b2d75955405f34d4a_L.jpg"
                        width="600"
                        height="600"
                        alt="Feature"
                        className="mx-auto aspect-square overflow-hidden rounded-xl object-cover"
                        data-ai-hint="farmer checking tablet"
                    />
                </div>
            </div>
        </section>

        <section id="faq" className="py-12 md:py-24 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <h2 className="text-3xl font-bold font-headline tracking-tighter sm:text-4xl">Questions Fréquemment Posées</h2>
            </div>
            <div className="mx-auto mt-8 max-w-3xl">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>Comment fonctionne l'IA d'AgriSure AI ?</AccordionTrigger>
                  <AccordionContent>
                    Notre IA utilise des modèles de reconnaissance d'images avancés (Gemini 2.5 Pro) pour analyser les photos et vidéos de vos animaux ou cultures. Elle détecte des signes de maladies, de parasites ou de stress, et génère un rapport détaillé.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>Quels types d'animaux et de cultures sont supportés ?</AccordionTrigger>
                  <AccordionContent>
                    Actuellement, notre système est optimisé pour les bovins, les ovins et les cultures céréalières. Nous travaillons constamment à étendre notre base de données pour inclure d'autres espèces et types de cultures.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>Mes données sont-elles sécurisées ?</AccordionTrigger>
                  <AccordionContent>
                    Oui, la sécurité de vos données est notre priorité absolue. Nous utilisons des protocoles de chiffrement de pointe et stockons vos informations sur des serveurs sécurisés. Vous gardez le contrôle total de vos données.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
          <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
            <Logo className="h-8 w-auto" />
            <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
              © {new Date().getFullYear()} AgriSure AI. Tous droits réservés.
            </p>
          </div>
          <nav className="flex gap-4 sm:gap-6">
            <Link href="#" className="text-sm hover:underline underline-offset-4">
                Mentions Légales
            </Link>
             <Link href="#" className="text-sm hover:underline underline-offset-4">
                Politique de confidentialité
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
