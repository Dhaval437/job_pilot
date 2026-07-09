import React from "react";
import { AlertCircle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProfileAttentionBannerProps {
  completionPercentage: number;
  missingFields: string[];
}

export function ProfileAttentionBanner({ completionPercentage, missingFields }: ProfileAttentionBannerProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;
  const isComplete = completionPercentage === 100;

  return (
    <div className={`w-full border rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm transition-colors ${
      isComplete ? "bg-success/5 border-success/20" : "bg-error/5 border-error/20"
    }`}>
      <div className="flex flex-col space-y-4">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <CheckCircle className="h-5 w-5 text-success" />
          ) : (
            <AlertCircle className="h-5 w-5 text-error" />
          )}
          <h2 className="text-lg font-bold text-text-primary">
            {isComplete ? "Profile Complete!" : "Profile needs attention"}
          </h2>
        </div>
        <p className="text-sm text-text-secondary">
          {isComplete
            ? "Your profile is fully detailed! You're ready to get tailored matches and generate high-quality resumes."
            : "Complete the missing fields to improve your chance of getting tailored matches and generating quality resumes."
          }
        </p>
        
        {!isComplete && missingFields.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {missingFields.slice(0, 5).map((field) => (
              <Badge key={field} variant="error" className="bg-error/10 text-error uppercase font-semibold">
                {field}
              </Badge>
            ))}
            {missingFields.length > 5 && (
              <Badge variant="error" className="bg-error/10 text-error uppercase font-semibold">
                +{missingFields.length - 5} MORE
              </Badge>
            )}
          </div>
        )}
      </div>
      
      {/* Circular Progress Indicator */}
      <div className="relative flex-shrink-0">
        <svg className="w-24 h-24 transform -rotate-90 origin-center">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className={isComplete ? "text-success/10" : "text-error/10"}
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={isComplete ? "text-success" : "text-error"}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
          <span className="text-xl font-bold text-text-primary">{completionPercentage}%</span>
        </div>
      </div>
    </div>
  );
}
