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
} from 'lucide-react';
import { jsPDF } from "jspdf";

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
import type { GenerateHealthReportOutput } from '@/ai/flows/generate-health-report';
import { generateHealthReport } from '@/ai/flows/generate-health-report';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Combobox } from './ui/combobox';

const animals = [
  { value: 'bessie', label: 'Bessie' },
  { value: 'clara', label: 'Clara the Cow' },
  { value: 'shaun', label: 'Shaun' },
];

export default function HealthReportForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  const [report, setReport] = useState<GenerateHealthReportOutput | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFiles = useCallback((selectedFiles: FileList | null) => {
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles);
      if (files.length + newFiles.length > 20) {
        toast({
          title: 'Maximum files exceeded',
          description: 'You can upload a maximum of 20 images.',
          variant: 'destructive',
        });
        return;
      }
      const newFileUrls = newFiles.map((file) => URL.createObjectURL(file));
      setFiles((prevFiles) => [...prevFiles, ...newFiles]);
      setPreviewUrls((prevUrls) => [...prevUrls, ...newFileUrls]);
      setReport(null);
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

  const handleGenerateReport = async () => {
    if (files.length === 0) {
       toast({
        title: 'Fichier manquant',
        description:
          'Veuillez télécharger au moins un fichier multimédia.',
        variant: 'destructive',
      });
      return;
    }
    if (!description && !audioBlob) {
      toast({
        title: 'Information manquante',
        description:
          'Veuillez fournir une description ou un mémo vocal.',
        variant: 'destructive',
      });
      return;
    }
     if (!animalName) {
      toast({
        title: 'Nom de l\'animal manquant',
        description: 'Veuillez sélectionner ou saisir un nom d\'animal.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setReport(null);

    try {
      const reader = new FileReader();
      // For simplicity, we'll use the first file for the report generation
      reader.readAsDataURL(files[0]);
      reader.onload = async () => {
        const mediaDataUri = reader.result as string;
        // TODO: Handle audio transcription if audioBlob exists
        const result = await generateHealthReport({
          mediaDataUri,
          animalSpecies: 'unknown', // The species field was removed, so we'll pass a placeholder
          farmerId: 'farmer-123', // Placeholder
          animalName: animalName,
          description: description,
        });
        setReport(result);
        toast({
          title: 'Rapport généré',
          description: 'L\'analyse de santé de votre animal est terminée.',
        });
      };
      reader.onerror = (error) => {
        throw new Error('Could not read file.');
      };
    } catch (error) {
      console.error(error);
      toast({
        title: 'L\'analyse a échoué',
        description:
          'Une erreur s\'est produite lors de la génération du rapport de santé. Veuillez réessayer.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadCertificate = () => {
    if (!report) return;
    const doc = new jsPDF();

    // Add logo
    // Note: You might need to convert your logo to a data URI or load it differently
    // For simplicity, we'll skip the logo here.
    
    // Title
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text("Certificat d'analyse de santé", 105, 20, { align: "center" });

    // Subtitle
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("AgriSure AI", 105, 30, { align: "center" });
    
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // Report Details
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("ID de l'animal:", 20, 50);
    doc.setFont("helvetica", "normal");
    doc.text(report.animalId, 60, 50);

    doc.setFont("helvetica", "bold");
    doc.text("Nom de l'animal:", 20, 60);
    doc.setFont("helvetica", "normal");
    doc.text(animalName || 'N/A', 60, 60);

    doc.setFont("helvetica", "bold");
    doc.text("État de santé:", 20, 70);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(report.healthStatus.toLowerCase().includes('healthy') ? '#16a34a' : '#dc2626');
    doc.text(report.healthStatus, 60, 70);
    doc.setTextColor('#000000');
    
    doc.setFont("helvetica", "bold");
    doc.text("Assurance déclenchée:", 20, 80);
    doc.setFont("helvetica", "normal");
    doc.text(report.insuranceTriggered ? 'Oui' : 'Non', 60, 80);

    doc.line(20, 90, 190, 90);

    // Potential Issues
    doc.setFont("helvetica", "bold");
    doc.text("Problèmes potentiels détectés:", 20, 100);
    doc.setFont("helvetica", "normal");
    const issues = report.potentialIssues.length > 0 ? report.potentialIssues.join(', ') : 'Aucun détecté.';
    const issuesLines = doc.splitTextToSize(issues, 170);
    doc.text(issuesLines, 20, 108);

    // Detailed Report
    doc.setFont("helvetica", "bold");
    doc.text("Rapport détaillé:", 20, 140);
    doc.setFont("helvetica", "normal");
    const reportLines = doc.splitTextToSize(report.report, 170);
    doc.text(reportLines, 20, 148);

    // Footer
    doc.line(20, 270, 190, 270);
    doc.setFontSize(10);
    doc.text(`Généré le: ${new Date().toLocaleDateString()}`, 20, 280);
    doc.text("Ceci est un rapport généré par l'IA.", 190, 280, { align: "right" });

    doc.save(`AgriSure-Certificat-${report.animalId}.pdf`);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const audioChunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        // You can now upload or process the audioBlob
        toast({ title: "Enregistrement terminé", description: "Le mémo audio a été enregistré." });
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast({ title: "Enregistrement en cours..." });

    } catch (err) {
      console.error("Erreur au démarrage de l'enregistrement:", err);
      toast({
        title: "Erreur d'enregistrement",
        description: "Impossible de démarrer l'enregistrement. Veuillez vérifier les autorisations du microphone.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
       // Stop all media tracks
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleMicClick = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const getUrgencyColor = (urgency: 'green' | 'orange' | 'red' | undefined) => {
    switch (urgency) {
      case 'green':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'orange':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'red':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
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
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(index);
                        }}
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
        {isLoading && (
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
                    variant={report.urgency === 'red' ? 'destructive' : 'default'}
                    className={cn('capitalize text-base px-4 py-1', getUrgencyColor(report.urgency))}
                  >
                    Urgence : {report.urgency}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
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
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm"
                      >
                        {risk}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Aucun risque détecté.
                    </p>
                  )}
                </div>
              </div>

               <div>
                <h4 className="font-semibold text-lg mb-2">Recommandations</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {report.recommendations}
                </p>
              </div>

              <Separator />
              <div>
                <h4 className="font-semibold text-lg mb-2">Statut de l'assurance</h4>
                <Alert
                  variant={report.insuranceTriggered ? 'destructive' : 'default'}
                >
                  {report.insuranceTriggered ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  )}
                  <AlertTitle>
                    {report.insuranceTriggered
                      ? 'Demande d\'assurance déclenchée'
                      : 'Aucune demande déclenchée'}
                  </AlertTitle>
                  <AlertDescription>
                    {report.insuranceTriggered
                      ? 'Une demande d\'assurance a été automatiquement initiée sur la base de l\'analyse de santé. Vous serez contacté sous peu.'
                      : 'La condition ne remplit pas les critères pour une demande d\'assurance automatique.'}
                  </AlertDescription>
                </Alert>
              </div>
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
