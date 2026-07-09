"use client";

import React, { useRef, useState } from "react";
import { CloudUpload, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { extractProfileFromResume } from "@/actions/ai";
import { uploadResume } from "@/actions/profile";
import { generateResumeAction } from "@/actions/resume";

interface ResumeSectionProps {
  resumePdfUrl: string | null;
  onProfileExtracted?: (data: any) => void;
}

export function ResumeSection({ resumePdfUrl, onProfileExtracted }: ResumeSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [generateSuccess, setGenerateSuccess] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== "application/pdf") {
      setError("Only PDF files are allowed.");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      setError("File size exceeds 5MB limit.");
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      const result = await uploadResume(formData);
      if (result.success) {
        setSuccess(true);
        // Automatically trigger extraction to fill the personal info fields immediately
        try {
          const extractResult = await extractProfileFromResume();
          if (extractResult.success && extractResult.data && onProfileExtracted) {
            onProfileExtracted(extractResult.data);
          }
        } catch (extractErr) {
          console.error("Auto-extraction failed", extractErr);
          // Don't surface error to user if auto-extract fails, they can retry via the button
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to upload resume.");
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDivClick = () => {
    fileInputRef.current?.click();
  };

  const handleExtract = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExtracting(true);
    setError(null);
    try {
      const result = await extractProfileFromResume();
      if (result.success && result.data && onProfileExtracted) {
        onProfileExtracted(result.data);
      }
    } catch (err: any) {
      setError(err.message || "Failed to extract profile.");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGenerateError(null);
    setGenerateSuccess(false);
    try {
      const result = await generateResumeAction();
      if (result.success) {
        setGenerateSuccess(true);
        window.location.href = '/api/resume/download';
      }
    } catch (err: any) {
      setGenerateError(err.message || "Failed to generate resume.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resume</CardTitle>
        <CardDescription>
          Upload an existing resume to auto-fill the profile, or generate a new tailored one from your details below.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col space-y-6">
        {/* Upload Dropzone */}
        <div 
          onClick={handleDivClick}
          className="border-2 border-dashed border-border-muted rounded-xl p-8 flex flex-col items-center justify-center bg-surface-secondary text-center hover:bg-surface-tertiary transition-colors cursor-pointer"
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="application/pdf"
            onChange={handleFileChange}
          />
          <div className="bg-surface border border-border p-3 rounded-full mb-4 shadow-sm">
            {isUploading ? (
              <Loader2 className="h-6 w-6 text-accent animate-spin" />
            ) : success ? (
              <CheckCircle2 className="h-6 w-6 text-success" />
            ) : (
              <CloudUpload className="h-6 w-6 text-accent" />
            )}
          </div>
          
          <p className="text-sm font-bold text-text-primary mb-1">
            {isUploading ? "Uploading..." : success ? "Resume uploaded successfully!" : "Click to upload or drag and drop"}
          </p>
          
          {!isUploading && !success && (
            <>
              <p className="text-xs text-text-muted mb-6">PDF formatting only. Maximum file size 5MB.</p>
              <Button variant="secondary" type="button" onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}>Select Resume</Button>
            </>
          )}

          {error && <p className="text-sm text-error mt-4">{error}</p>}
          
          {!isUploading && !error && (success || resumePdfUrl) && (
            <div className="mt-4 flex flex-col items-center">
              <p className="text-sm text-success mb-2">
                {success ? "Resume uploaded successfully!" : "You already have a resume uploaded."}
              </p>
              <Button 
                variant="primary" 
                type="button" 
                onClick={handleExtract} 
                disabled={isExtracting}
                className="mt-2"
              >
                {isExtracting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Extracting...
                  </>
                ) : (
                  "Extract from Resume"
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Generate Resume Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-sm text-text-secondary">Need a fresh document based on the fields below?</p>
          <div className="flex flex-col items-end">
            <Button 
              variant="primary" 
              className="flex items-center gap-2"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
              {isGenerating ? "Generating..." : "Generate Resume from Profile"}
            </Button>
            {generateError && <p className="text-xs text-error mt-2">{generateError}</p>}
            {generateSuccess && <p className="text-xs text-success mt-2">Resume generated successfully!</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
