'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  HeartPulse,
  Loader2,
  UploadCloud,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import type { GenerateHealthReportOutput } from '@/ai/flows/generate-health-report';
import { generateHealthReport } from '@/ai/flows/generate-health-report';
import { Separator } from './ui/separator';

export default function HealthReportForm() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [species, setSpecies] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<GenerateHealthReportOutput | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setReport(null);
    }
  };

  const handleGenerateReport = async () => {
    if (!file || !species) {
      toast({
        title: 'Missing Information',
        description: 'Please upload a photo and select an animal species.',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    setReport(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const mediaDataUri = reader.result as string;
        const result = await generateHealthReport({
          mediaDataUri,
          animalSpecies: species,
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
    <div className="grid gap-8 lg:grid-cols-5">
      <Card className="lg:col-span-2 shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">
            Upload & Analyze
          </CardTitle>
          <CardDescription>
            Upload a photo or video of your animal for an AI health analysis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div
            className="group relative flex h-64 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 text-center transition-colors hover:border-primary hover:bg-muted/40"
            onClick={() => fileInputRef.current?.click()}
          >
            <Input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*,video/*"
              onChange={handleFileChange}
            />
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt="Animal preview"
                layout="fill"
                objectFit="contain"
                className="rounded-lg p-2"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <UploadCloud className="h-10 w-10" />
                <p className="font-semibold">Click or drag to upload</p>
                <p className="text-xs">Supports images and videos.</p>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="species">Animal Species</Label>
            <Select onValueChange={setSpecies} value={species}>
              <SelectTrigger id="species">
                <SelectValue placeholder="Select species..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cow">Cow</SelectItem>
                <SelectItem value="sheep">Sheep</SelectItem>
                <SelectItem value="goat">Goat</SelectItem>
                <SelectItem value="pig">Pig</SelectItem>
                <SelectItem value="chicken">Chicken</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerateReport}
            disabled={isLoading || !file || !species}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Generate Report'
            )}
          </Button>
        </CardFooter>
      </Card>

      <div className="lg:col-span-3">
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
                    <CardDescription>Animal ID: {report.animalId}</CardDescription>
                </div>
                <div>
                     <Badge 
                        variant={report.healthStatus.toLowerCase().includes('healthy') ? 'default' : 'destructive'}
                        className={`capitalize text-base px-4 py-1 ${report.healthStatus.toLowerCase().includes('healthy') ? 'bg-green-100 text-green-800 border-green-300' : 'bg-red-100 text-red-800 border-red-300'}`}
                     >
                        {report.healthStatus}
                    </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <Separator />
                <div>
                    <h4 className="font-semibold text-lg mb-2">Potential Issues</h4>
                    <div className="flex flex-wrap gap-2">
                        {report.potentialIssues.length > 0 ? report.potentialIssues.map((issue, index) => (
                            <Badge key={index} variant="secondary" className="text-sm">{issue}</Badge>
                        )) : (
                            <p className="text-sm text-muted-foreground">No potential issues detected.</p>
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
                <Alert variant={report.insuranceTriggered ? 'destructive' : 'default'}>
                    {report.insuranceTriggered ? (
                        <AlertCircle className="h-4 w-4" />
                    ) : (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                    )}
                    <AlertTitle>
                        {report.insuranceTriggered ? 'Insurance Claim Triggered' : 'No Claim Triggered'}
                    </AlertTitle>
                    <AlertDescription>
                        {report.insuranceTriggered 
                        ? 'An insurance claim has been automatically initiated based on the health analysis. You will be contacted shortly.'
                        : 'The animal\'s condition does not meet the criteria for an automatic insurance claim.'}
                    </AlertDescription>
                </Alert>
               </div>
            </CardContent>
             <CardFooter>
                <Button variant="outline" className="w-full">Download Certificate</Button>
            </CardFooter>
          </Card>
        )}
        {!isLoading && !report && (
             <div className="flex h-full min-h-[500px] flex-col items-center justify-center rounded-lg border border-dashed bg-card p-8 text-center">
                <HeartPulse className="h-16 w-16 text-muted-foreground/50" />
                <h3 className="mt-4 font-headline text-2xl text-muted-foreground">
                    Your Report Will Appear Here
                </h3>
                <p className="text-muted-foreground">
                    Upload an image and generate a report to see the results.
                </p>
          </div>
        )}
      </div>
    </div>
  );
}
