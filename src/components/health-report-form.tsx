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
} from 'lucide-react';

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

export default function HealthReportForm() {
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [animalName, setAnimalName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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
  }, [files, toast]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(event.target.files);
  };
  
  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setPreviewUrls(previewUrls.filter((_, i) => i !== index));
    URL.revokeObjectURL(previewUrls[index]);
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
            <Select onValueChange={setAnimalName} value={animalName}>
              <SelectTrigger>
                <SelectValue placeholder="Select or type an animal name" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bessie">Bessie</SelectItem>
                <SelectItem value="clara">Clara the Cow</SelectItem>
                <SelectItem value="shaun">Shaun</SelectItem>
                <Input
                  type="text"
                  placeholder="Or type a new name"
                  className="mt-2"
                  onChange={(e) => setAnimalName(e.target.value)}
                  value={
                    ['bessie', 'clara', 'shaun'].includes(animalName)
                      ? ''
                      : animalName
                  }
                />
              </SelectContent>
            </Select>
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
            <Button variant="outline" className="w-full justify-start">
              <Mic className="mr-2 h-4 w-4" />
              Start Recording (3 min max)
            </Button>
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
              <Button variant="outline" className="w-full">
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
