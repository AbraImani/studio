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
    if (files.length === 0 || !description) {
      toast({
        title: 'Missing Information',
        description:
          'Please upload at least one photo and provide a description.',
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
        const result = await generateHealthReport({
          mediaDataUri,
          animalSpecies: 'unknown', // The species field was removed, so we'll pass a placeholder
          farmerId: 'farmer-123', // Placeholder
        });
        setReport(result);
        toast({
          title: 'Report Generated',
          description: 'The health analysis for your animal is complete.',
        });
      };
      reader.onerror = (error) => {
        throw new Error('Could not read file.');
      };
    } catch (error) {
      console.error(error);
      toast({
        title: 'Analysis Failed',
        description:
          'There was an error generating the health report. Please try again.',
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
    doc.text("Health Analysis Certificate", 105, 20, { align: "center" });

    // Subtitle
    doc.setFontSize(14);
    doc.setFont("helvetica", "normal");
    doc.text("AgriSure AI", 105, 30, { align: "center" });
    
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // Report Details
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Animal ID:", 20, 50);
    doc.setFont("helvetica", "normal");
    doc.text(report.animalId, 60, 50);

    doc.setFont("helvetica", "bold");
    doc.text("Animal Name:", 20, 60);
    doc.setFont("helvetica", "normal");
    doc.text(animalName || 'N/A', 60, 60);

    doc.setFont("helvetica", "bold");
    doc.text("Health Status:", 20, 70);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(report.healthStatus.toLowerCase().includes('healthy') ? '#16a34a' : '#dc2626');
    doc.text(report.healthStatus, 60, 70);
    doc.setTextColor('#000000');
    
    doc.setFont("helvetica", "bold");
    doc.text("Insurance Triggered:", 20, 80);
    doc.setFont("helvetica", "normal");
    doc.text(report.insuranceTriggered ? 'Yes' : 'No', 60, 80);

    doc.line(20, 90, 190, 90);

    // Potential Issues
    doc.setFont("helvetica", "bold");
    doc.text("Potential Issues Detected:", 20, 100);
    doc.setFont("helvetica", "normal");
    const issues = report.potentialIssues.length > 0 ? report.potentialIssues.join(', ') : 'None detected.';
    const issuesLines = doc.splitTextToSize(issues, 170);
    doc.text(issuesLines, 20, 108);

    // Detailed Report
    doc.setFont("helvetica", "bold");
    doc.text("Detailed Report:", 20, 140);
    doc.setFont("helvetica", "normal");
    const reportLines = doc.splitTextToSize(report.report, 170);
    doc.text(reportLines, 20, 148);

    // Footer
    doc.line(20, 270, 190, 270);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 280);
    doc.text("This is an AI-generated report.", 190, 280, { align: "right" });

    doc.save(`AgriSure-Certificate-${report.animalId}.pdf`);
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
        toast({ title: "Recording finished", description: "Audio memo saved." });
      };

      mediaRecorder.start();
      setIsRecording(true);
      toast({ title: "Recording started..." });

    } catch (err) {
      console.error("Error starting recording:", err);
      toast({
        title: "Recording Error",
        description: "Could not start recording. Please check microphone permissions.",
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


  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Upload & Analysis</CardTitle>
          <CardDescription>
            Upload media, add details, and get an AI-powered health report for
            your animal.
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
              accept="image/*"
              onChange={handleFileChange}
              multiple
            />
             {previewUrls.length > 0 ? (
               <div className="flex flex-wrap gap-2 justify-center">
                 {previewUrls.map((url, index) => (
                  <div key={index} className="relative">
                    <Image
                      src={url}
                      alt={`Animal preview ${index + 1}`}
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
                <p className="font-semibold">Click to upload or drag and drop</p>
                <p className="text-xs">Images (max 20)</p>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="animalName">Animal's Name or ID</Label>
             <Combobox
                items={animals}
                value={animalName}
                onChange={setAnimalName}
                placeholder="Select or type an animal name"
                inputPlaceholder="Type a new name..."
              />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Add any relevant details about the animal's condition or behavior."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <Label>Voice Memo</Label>
            <Button variant="outline" className="w-full justify-start" onClick={handleMicClick}>
              {isRecording ? (
                 <>
                  <StopCircle className="mr-2 h-4 w-4 text-red-500 animate-pulse" />
                  Stop Recording
                </>
              ) : (
                 <>
                  <Mic className="mr-2 h-4 w-4" />
                   Start Recording (3 min max)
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
            disabled={isLoading || files.length === 0 || !description}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Animal'
            )}
          </Button>
        </CardFooter>
      </Card>

      <div className="lg:sticky top-8">
        <CardTitle className="font-headline text-2xl mb-4">Analysis Results</CardTitle>
        {isLoading && (
          <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-lg border border-dashed bg-card p-8 text-center">
            <HeartPulse className="h-16 w-16 animate-pulse text-primary" />
            <h3 className="mt-4 font-headline text-2xl">
              Analyzing Health Data
            </h3>
            <p className="text-muted-foreground">
              Our AI is currently examining the media. This may take a moment.
            </p>
          </div>
        )}
        {report && (
          <Card className="shadow-lg animate-in fade-in-50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="font-headline text-2xl">
                    Health Analysis Report
                  </CardTitle>
                  <CardDescription>
                    Animal ID: {report.animalId}
                  </CardDescription>
                </div>
                <div>
                  <Badge
                    variant={
                      report.healthStatus.toLowerCase().includes('healthy')
                        ? 'default'
                        : 'destructive'
                    }
                    className={`capitalize text-base px-4 py-1 ${
                      report.healthStatus.toLowerCase().includes('healthy')
                        ? 'bg-green-100 text-green-800 border-green-300'
                        : 'bg-red-100 text-red-800 border-red-300'
                    }`}
                  >
                    {report.healthStatus}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <Separator />
              <div>
                <h4 className="font-semibold text-lg mb-2">
                  Potential Issues
                </h4>
                <div className="flex flex-wrap gap-2">
                  {report.potentialIssues.length > 0 ? (
                    report.potentialIssues.map((issue, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm"
                      >
                        {issue}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No potential issues detected.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-lg mb-2">Detailed Report</h4>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {report.report}
                </p>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold text-lg mb-2">Insurance Status</h4>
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
                      ? 'Insurance Claim Triggered'
                      : 'No Claim Triggered'}
                  </AlertTitle>
                  <AlertDescription>
                    {report.insuranceTriggered
                      ? 'An insurance claim has been automatically initiated based on the health analysis. You will be contacted shortly.'
                      : "The animal's condition does not meet the criteria for an automatic insurance claim."}
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full" onClick={handleDownloadCertificate} disabled={!report}>
                Download Certificate
              </Button>
            </CardFooter>
          </Card>
        )}
        {!isLoading && !report && (
          <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-lg border border-dashed bg-card p-8 text-center">
             <ImageIcon className="h-16 w-16 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium text-muted-foreground">
             Upload media and add details to see the AI analysis here.
            </h3>
          </div>
        )}
      </div>
    </div>
  );
}
