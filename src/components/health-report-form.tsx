
'use client';

import { useState, useRef, useCallback } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Loader2,
  UploadCloud,
  Mic,
  Image as ImageIcon,
  X,
  StopCircle,
  LifeBuoy,
  Send,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import type { GenerateHealthReportOutput, GenerateHealthReportInput, ConversationTurn } from '@/ai/schemas/health-report';
import { generateHealthReport } from '@/ai/flows/generate-health-report';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { Combobox } from './ui/combobox';
import { cn } from '@/lib/utils';
import { db, auth } from '@/lib/firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { generateCertificatePdf } from '@/lib/pdfGenerator';
import { type AnalysisHistoryItem } from '@/services/historyService';

const animals = [
  { value: 'bessie', label: 'Bessie' },
  { value: 'clara', label: 'Clara la Vache' },
  { value: 'shaun', label: 'Shaun' },
];

export default function HealthReportForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [location, setLocation] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  const [report, setReport] = useState<GenerateHealthReportOutput | null>(null);
  const [conversation, setConversation] = useState<ConversationTurn[]>([]);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [isAnswering, setIsAnswering] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const router = useRouter();
  const [user] = useAuthState(auth);

  const handleFiles = useCallback((selectedFiles: FileList | null) => {
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles);
      if (files.length + newFiles.length > 20) {
        toast({
          title: 'Maximum de fichiers atteint',
          description: 'Vous ne pouvez téléverser que 20 fichiers maximum.',
          variant: 'destructive',
        });
        return;
      }
      const newFileUrls = newFiles.map((file) => URL.createObjectURL(file));
      setFiles((prevFiles) => [...prevFiles, ...newFiles]);
      setPreviewUrls((prevUrls) => [...prevUrls, ...newFileUrls]);
      setReport(null);
      setConversation([]);
    }
  }, [files.length, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
  };
  
  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    const urlToRemove = previewUrls[index];
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
    URL.revokeObjectURL(urlToRemove);
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const saveReportToFirestore = async (reportData: GenerateHealthReportOutput, mediaUri: string) => {
    if (!user) {
       toast({ title: "Non authentifié", description: "Vous devez être connecté pour sauvegarder un rapport.", variant: "destructive" });
       return;
    }
    try {
      await addDoc(collection(db, "analysisHistory"), {
        userId: user.uid,
        animal: animalName,
        date: new Date().toISOString().split('T')[0],
        image: mediaUri,
        summary: reportData.summary,
        status: reportData.healthStatus,
        urgency: reportData.urgency,
        recommendations: reportData.recommendations,
        recurring: false,
        report: reportData.report,
        detectedRisks: reportData.detectedRisks,
        insuranceTriggered: reportData.insuranceTriggered,
        createdAt: serverTimestamp(),
        animalId: reportData.animalId,
      });
      toast({
        title: "Rapport sauvegardé",
        description: "Le rapport d'analyse a été sauvegardé dans votre historique.",
      });
    } catch (e) {
      console.error("Error adding document: ", e);
       toast({
        title: "Erreur de sauvegarde",
        description: "Impossible de sauvegarder le rapport dans la base de données.",
        variant: "destructive",
      });
    }
  };

  const processAndGenerateReport = async (baseInput: Omit<GenerateHealthReportInput, 'conversationHistory'>) => {
    const result = await generateHealthReport({ ...baseInput, conversationHistory: conversation });
    setReport(result);
    // Add AI's main report as the first turn in the conversation
    const initialReportTurn: ConversationTurn = { role: 'model', content: result.report };
    setConversation([initialReportTurn]);
    
    toast({
      title: 'Rapport généré',
      description: 'L\'analyse de santé de votre animal est terminée.',
    });
    await saveReportToFirestore(result, baseInput.media.url);
  };


  const handleGenerateReport = async () => {
    if (files.length === 0) {
       toast({ title: 'Fichier manquant', description: 'Veuillez télécharger au moins un fichier multimédia.', variant: 'destructive' });
       return;
    }
    if (!description && !audioBlob) {
      toast({ title: 'Information manquante', description: 'Veuillez fournir une description ou un mémo vocal.', variant: 'destructive' });
      return;
    }
     if (!animalName) {
      toast({ title: 'Nom de l\'animal manquant', description: 'Veuillez sélectionner ou saisir un nom d\'animal.', variant: 'destructive' });
      return;
    }
    if (!user) {
        toast({ title: "Non authentifié", description: "Veuillez vous connecter pour générer un rapport.", variant: "destructive" });
        return;
    }

    setIsLoading(true);
    setReport(null);
    setConversation([]);

    try {
      const file = files[0];
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const mediaDataUri = reader.result as string;
        const baseInput = {
          media: {
            url: mediaDataUri,
            contentType: file.type,
          },
          animalSpecies: 'unknown',
          farmerId: user.uid,
          animalName: animalName,
          description: description,
          location: location,
        };

        if (audioBlob) {
          const audioReader = new FileReader();
          audioReader.readAsDataURL(audioBlob);
          audioReader.onloadend = async () => {
            const audioDataUri = audioReader.result as string;
            await processAndGenerateReport({ ...baseInput, audioDataUri });
          };
           audioReader.onerror = () => { throw new Error('Could not read audio file.'); };
        } else {
           await processAndGenerateReport(baseInput);
        }
      };
      reader.onerror = () => { throw new Error('Could not read file.'); };
    } catch (error) {
      console.error(error);
      toast({ title: 'L\'analyse a échoué', description: 'Une erreur s\'est produite lors de la génération du rapport de santé. Veuillez réessayer.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const getFileAsDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
  };

   const handleFollowUp = async () => {
    if (!followUpQuestion || !report || !user || files.length === 0) return;

    setIsAnswering(true);
    const userTurn: ConversationTurn = { role: 'user', content: followUpQuestion };
    const newConversationHistory = [...conversation, userTurn];
    setConversation(newConversationHistory);
    setFollowUpQuestion('');

    try {
        const file = files[0];
        const mediaDataUri = await getFileAsDataUri(file);

        const baseInput: GenerateHealthReportInput = {
            media: {
                url: mediaDataUri,
                contentType: file.type
            },
            animalSpecies: 'unknown',
            farmerId: user.uid,
            animalName: animalName,
            description: description,
            location: location,
            conversationHistory: newConversationHistory,
        };

        // We call the same flow, but this time it will act on the conversation
        const result = await generateHealthReport(baseInput);
        
        const modelTurn: ConversationTurn = { role: 'model', content: result.report };
        setConversation(prev => [...prev, modelTurn]);
        
        // Optionally update the main report display with the latest info
        setReport(prev => prev ? { ...prev, report: result.report } : result);

    } catch (error) {
        console.error("Error during follow-up:", error);
        toast({ title: "Erreur", description: "Impossible d'obtenir une réponse de l'IA.", variant: "destructive" });
        // Optionally remove the user's question if the API call fails
        setConversation(conversation);
    } finally {
        setIsAnswering(false);
    }
  };


  const handleDownloadCertificate = () => {
    if (!report) return;
    const analysisItem: Omit<AnalysisHistoryItem, 'id' | 'date' | 'recurring'> = {
        animal: animalName,
        image: previewUrls[0],
        summary: report.summary,
        status: report.healthStatus,
        urgency: report.urgency,
        recommendations: report.recommendations,
        report: report.report,
        detectedRisks: report.detectedRisks,
        insuranceTriggered: report.insuranceTriggered,
        animalId: report.animalId,
    };
    generateCertificatePdf(analysisItem);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        toast({ title: "Enregistrement terminé", description: "Le mémo audio a été enregistré." });
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast({ title: "Enregistrement en cours..." });

    } catch (err) {
      console.error("Erreur au démarrage de l'enregistrement:", err);
      toast({ title: "Erreur d'enregistrement", description: "Impossible de démarrer l'enregistrement. Veuillez vérifier les autorisations du microphone.", variant: "destructive" });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
       mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const handleMicClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const getUrgencyColorClass = (urgency: 'Léger' | 'Modéré' | 'Critique' | undefined) => {
    switch (urgency) {
      case 'Léger': return 'bg-green-100 text-green-800 border-green-300';
      case 'Modéré': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Critique': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };
  
  const getUrgencyTextColorClass = (urgency: 'Non urgente' | 'Recommandée' | 'Urgente' | undefined) => {
    switch (urgency) {
      case 'Urgente': return 'text-red-600 font-bold';
      case 'Recommandée': return 'text-orange-600 font-bold';
      default: return 'text-green-600';
    }
  };


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Téléversement & Analyse</CardTitle>
          <CardDescription>
            Téléversez des médias, ajoutez des détails et obtenez un rapport de santé pour
            votre animal ou votre culture, généré par l'IA.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className={cn(
              'group relative flex h-48 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 p-4 text-center transition-colors hover:border-primary hover:bg-muted/40',
              isDragging && 'border-primary bg-muted/40'
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*,video/*,.pdf,.csv"
              onChange={handleFileChange}
              multiple
            />
             {previewUrls.length > 0 ? (
               <div className="flex flex-wrap gap-2 justify-center">
                 {previewUrls.map((url, index) => (
                  <div key={index} className="relative">
                    <Image
                      src={url}
                      alt={`Aperçu ${index + 1}`}
                      width={80}
                      height={80}
                      className="rounded-md object-cover aspect-square"
                    />
                     <Button
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                        onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                  </div>
                ))}
               </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <UploadCloud className="h-10 w-10" />
                <p className="font-semibold">Cliquez pour téléverser ou glissez-déposez</p>
                <p className="text-xs">Images, Vidéos, PDF, CSV (max 20)</p>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="animalName">Nom ou ID de l'animal/culture <span className="text-red-500">*</span></Label>
             <Combobox
                items={animals}
                value={animalName}
                onChange={setAnimalName}
                placeholder="Sélectionnez ou tapez un nom"
                inputPlaceholder="Taper un nouveau nom..."
              />
          </div>
           <div className="space-y-2">
            <Label htmlFor="location">Zone géographique (pour le contexte)</Label>
            <Input
              id="location"
              placeholder="Ex : Bordeaux, France"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Ajoutez des détails pertinents sur l'état ou le comportement."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Mémo Vocal</Label>
             <div className='text-center text-sm text-muted-foreground pb-2'>
              Ajouter une description OU un mémo vocal.
            </div>
            <Button variant="outline" className="w-full justify-start" onClick={handleMicClick}>
              {isRecording ? (
                 <>
                  <StopCircle className="mr-2 h-4 w-4 text-red-500 animate-pulse" />
                  Arrêter l'enregistrement
                </>
              ) : (
                 <>
                  <Mic className="mr-2 h-4 w-4" />
                   Commencer l'enregistrement (3 min max)
                </>
              )}
            </Button>
            {audioBlob && (
              <audio controls src={URL.createObjectURL(audioBlob)} className="w-full mt-2" />
            )}
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button
            onClick={handleGenerateReport}
            disabled={isLoading || files.length === 0 || (!description && !audioBlob) || !animalName}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyse en cours...
              </>
            ) : (
              'Analyser'
            )}
          </Button>
        </CardFooter>
      </Card>

      <div className="lg:sticky top-8">
        <CardTitle className="font-headline text-2xl mb-4">Résultats de l'analyse</CardTitle>
        {isLoading && !report && (
          <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-lg border border-dashed bg-card p-8 text-center">
            <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
            <h3 className="mt-4 font-headline text-2xl">
              Analyse des données de santé
            </h3>
            <p className="text-muted-foreground">
              Notre IA examine actuellement les médias. Cela peut prendre un moment.
            </p>
          </div>
        )}
        {report && (
          <Card className="shadow-lg animate-in fade-in-50">
            <CardHeader>
               <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="font-headline text-2xl">
                    Rapport d'analyse
                  </CardTitle>
                  <CardDescription>
                    ID : {report.animalId}
                  </CardDescription>
                </div>
                <div>
                  <Badge
                    variant={report.healthStatus === 'Critique' ? 'destructive' : 'default'}
                    className={cn('capitalize text-base px-4 py-1', getUrgencyColorClass(report.healthStatus))}
                  >
                   Gravité : {report.healthStatus}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
                {previewUrls[0] && (
                  <div className="relative aspect-video w-full">
                    <Image
                      src={previewUrls[0]}
                      alt="Aperçu du média analysé"
                      fill
                      className="rounded-md object-cover"
                    />
                  </div>
                )}
              <Separator />
               <div>
                <h4 className="font-semibold text-lg mb-2">Résumé</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {report.summary}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-2">
                  Risques Détectés
                </h4>
                <div className="flex flex-wrap gap-2">
                  {report.detectedRisks.length > 0 ? (
                    report.detectedRisks.map((risk, index) => (
                      <Badge key={index} variant="secondary" className="text-sm">{risk}</Badge>
                    ))
                  ) : ( <p className="text-sm text-muted-foreground">Aucun risque détecté.</p> )}
                </div>
              </div>

               <div>
                <h4 className="font-semibold text-lg mb-2">Recommandations</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {report.recommendations}
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-lg mb-2">Intervention Professionnelle</h4>
                <p className={cn("text-sm", getUrgencyTextColorClass(report.urgency))}>
                 {report.urgency}
                </p>
              </div>

              <Separator />
               <div className="space-y-4">
                  <h4 className="font-semibold text-lg">Discussion avec l'IA</h4>
                  <div className="space-y-4 max-h-64 overflow-y-auto pr-4">
                      {conversation.slice(1).map((turn, index) => (
                          <div key={index} className={cn("p-3 rounded-lg", turn.role === 'user' ? 'bg-muted' : 'bg-primary/10')}>
                              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{turn.content}</p>
                          </div>
                      ))}
                  </div>
                  <div className="flex items-center gap-2">
                      <Input
                          placeholder="Posez une question sur ce rapport..."
                          value={followUpQuestion}
                          onChange={(e) => setFollowUpQuestion(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && !isAnswering && handleFollowUp()}
                          disabled={isAnswering}
                      />
                      <Button onClick={handleFollowUp} disabled={isAnswering || !followUpQuestion}>
                          {isAnswering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                      </Button>
                  </div>
              </div>

              <Separator />
              <div>
                <h4 className="font-semibold text-lg mb-2">Statut de l'assurance</h4>
                <Alert variant={report.insuranceTriggered ? 'destructive' : 'default'}>
                  {report.insuranceTriggered ? ( <AlertCircle className="h-4 w-4" /> ) : ( <CheckCircle2 className="h-4 w-4 text-green-600" /> )}
                  <AlertTitle>
                    {report.insuranceTriggered ? 'Demande d\'assurance déclenchée' : 'Aucune demande déclenchée'}
                  </AlertTitle>
                  <AlertDescription>
                    {report.insuranceTriggered
                      ? 'Une demande d\'assurance a été automatiquement initiée sur la base de l\'analyse de santé. Vous serez contacté sous peu.'
                      : 'La condition ne remplit pas les critères pour une demande d\'assurance automatique.'}
                  </AlertDescription>
                </Alert>
              </div>
               {report.healthStatus === 'Critique' && (
                <Button variant="destructive" className="w-full mt-4" onClick={() => router.push('/insurance')}>
                  <LifeBuoy className="mr-2 h-4 w-4" />
                  Demander une couverture d'assurance
                </Button>
              )}
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={handleDownloadCertificate} disabled={!report}>
                Télécharger le certificat
              </Button>
            </CardFooter>
          </Card>
        )}
        {!isLoading && !report && (
          <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-lg border border-dashed bg-card p-8 text-center">
             <ImageIcon className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-muted-foreground">
             Téléversez des médias et ajoutez des détails pour voir l'analyse de l'IA ici.
            </h3>
          </div>
        )}
      </div>
    </div>
  );
}

    