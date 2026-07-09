"use client";

import React, { useState, useCallback } from "react";
import { ResumeSection } from "./ResumeSection";
import { ProfileForm } from "./ProfileForm";
import { ProfileAttentionBanner } from "./ProfileAttentionBanner";
import { saveProfile } from "@/actions/profile";

interface ProfileClientWrapperProps {
  initialProfile: any;
}

export function ProfileClientWrapper({ initialProfile }: ProfileClientWrapperProps) {
  const [profileData, setProfileData] = useState(initialProfile || {});

  const requiredFields = [
    { key: "full_name", label: "NAME" },
    { key: "phone", label: "PHONE" },
    { key: "location", label: "LOCATION" },
    { key: "current_title", label: "CURRENT TITLE" },
    { key: "experience_level", label: "EXPERIENCE LEVEL" },
    { key: "years_experience", label: "YEARS EXPERIENCE" },
    { key: "skills", label: "SKILLS" },
    { key: "work_experience", label: "WORK EXPERIENCE" },
    { key: "education", label: "EDUCATION" },
    { key: "job_titles_seeking", label: "JOB TITLES SEEKING" },
    { key: "remote_preference", label: "REMOTE PREFERENCE" },
  ];

  let filledFieldsCount = 0;
  const liveMissingFields: string[] = [];

  for (const field of requiredFields) {
    const val = profileData[field.key];
    let hasValue = false;
    
    if (Array.isArray(val)) {
      if (field.key === "work_experience") {
        hasValue = val.some(item => item.company?.trim() || item.title?.trim());
      } else if (field.key === "education") {
        hasValue = val.some(item => item.institution?.trim() || item.field?.trim());
      } else {
        hasValue = val.length > 0;
      }
    } else if (typeof val === 'string') {
      hasValue = val.trim() !== "";
    } else if (val !== null && val !== undefined) {
      hasValue = true;
    }
    
    if (hasValue) {
      filledFieldsCount++;
    } else {
      liveMissingFields.push(field.label);
    }
  }

  const completionPercentage = Math.round((filledFieldsCount / requiredFields.length) * 100);
  const missingFields = liveMissingFields;

  // Called when AI extraction completes — merge extracted data into profileData
  const handleProfileExtracted = useCallback((data: any) => {
    setProfileData((prev: any) => {
      const merged = { ...prev };
      for (const key in data) {
        const val = data[key];
        // Only overwrite if the AI actually extracted something meaningful
        if (val !== null && val !== undefined && val !== "") {
          if (Array.isArray(val)) {
            if (val.length > 0) merged[key] = val;
          } else {
            merged[key] = val;
          }
        }
      }
      return merged;
    });
  }, []);

  // Called when the user edits any form field — keep profileData in sync for the banner
  const handleProfileChange = useCallback((data: any) => {
    setProfileData((prev: any) => ({ ...prev, ...data }));
  }, []);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <ProfileAttentionBanner 
        completionPercentage={completionPercentage} 
        missingFields={missingFields} 
      />
      <ResumeSection 
        resumePdfUrl={profileData.resume_pdf_url || null} 
        onProfileExtracted={handleProfileExtracted}
      />
      <ProfileForm 
        profile={profileData} 
        onProfileChange={handleProfileChange}
      />
    </div>
  );
}
