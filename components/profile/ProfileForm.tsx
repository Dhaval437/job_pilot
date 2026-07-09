"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveProfile } from "@/actions/profile";

interface ProfileFormProps {
  profile?: any;
  onProfileChange?: (data: any) => void;
}

const EMPTY_WORK = { company: "", title: "", startDate: "", endDate: "", current: false, responsibilities: "" };
const EMPTY_EDU = { degree: "bachelors", field: "", institution: "", gradYear: "" };

export function ProfileForm({ profile = {}, onProfileChange }: ProfileFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // ── Scalar fields ──
  const [fullName, setFullName] = useState(profile.full_name || "");
  const [email, setEmail] = useState(profile.email || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [location, setLocation] = useState(profile.location || "");
  const [linkedin, setLinkedin] = useState(profile.linkedin_url || "");
  const [portfolio, setPortfolio] = useState(profile.portfolio_url || "");
  const [workAuth, setWorkAuth] = useState(profile.work_authorization || "citizen");
  const [jobTitle, setJobTitle] = useState(profile.current_title || "");
  const [expLevel, setExpLevel] = useState(profile.experience_level || "junior");
  const [yearsExp, setYearsExp] = useState(profile.years_experience ?? "");
  const [salary, setSalary] = useState(profile.salary_expectation || "");
  const [remotePref, setRemotePref] = useState(profile.remote_preference || "any");
  const [titlesSeeking, setTitlesSeeking] = useState(
    profile.job_titles_seeking ? profile.job_titles_seeking.join(", ") : ""
  );
  const [preferredLocations, setPreferredLocations] = useState(
    profile.preferred_locations ? profile.preferred_locations.join(", ") : ""
  );

  // ── Array fields ──
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [industries, setIndustries] = useState<string[]>(profile.industries || []);
  const [industryInput, setIndustryInput] = useState("");
  const [workExperience, setWorkExperience] = useState<any[]>(
    profile.work_experience?.length ? profile.work_experience : []
  );
  const [education, setEducation] = useState<any[]>(
    profile.education?.length ? profile.education : [{ ...EMPTY_EDU }]
  );

  // ── Sync ALL local state when profile prop changes (e.g. AI extraction) ──
  useEffect(() => {
    setFullName(profile.full_name || "");
    setEmail(profile.email || "");
    setPhone(profile.phone || "");
    setLocation(profile.location || "");
    setLinkedin(profile.linkedin_url || "");
    setPortfolio(profile.portfolio_url || "");
    setWorkAuth(profile.work_authorization || "citizen");
    setJobTitle(profile.current_title || "");
    setExpLevel(profile.experience_level || "junior");
    setYearsExp(profile.years_experience ?? "");
    setSalary(profile.salary_expectation || "");
    setRemotePref(profile.remote_preference || "any");
    setTitlesSeeking(
      profile.job_titles_seeking ? profile.job_titles_seeking.join(", ") : ""
    );
    setPreferredLocations(
      profile.preferred_locations ? profile.preferred_locations.join(", ") : ""
    );

    if (profile.skills) setSkills(profile.skills);
    if (profile.industries) setIndustries(profile.industries);
    if (profile.work_experience?.length) setWorkExperience(profile.work_experience);
    if (profile.education?.length) setEducation(profile.education);
  }, [profile]);

  // ── Notify parent of local edits so the banner stays in sync ──
  const notifyParent = useCallback(
    (overrides: Record<string, any> = {}) => {
      if (!onProfileChange) return;
      onProfileChange({
        full_name: fullName,
        email,
        phone,
        location,
        linkedin_url: linkedin,
        portfolio_url: portfolio,
        work_authorization: workAuth,
        current_title: jobTitle,
        experience_level: expLevel,
        years_experience: yearsExp,
        salary_expectation: salary,
        remote_preference: remotePref,
        job_titles_seeking: titlesSeeking.split(",").map((s: string) => s.trim()).filter(Boolean),
        preferred_locations: preferredLocations.split(",").map((s: string) => s.trim()).filter(Boolean),
        skills,
        industries,
        work_experience: workExperience,
        education,
        ...overrides,
      });
    },
    [
      fullName, email, phone, location, linkedin, portfolio, workAuth,
      jobTitle, expLevel, yearsExp, salary, remotePref, titlesSeeking,
      preferredLocations, skills, industries, workExperience, education,
      onProfileChange,
    ]
  );

  // Push local changes up whenever any field changes
  useEffect(() => {
    notifyParent();
  }, [notifyParent]);

  // ── Handlers ──
  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleAddIndustry = () => {
    if (industryInput.trim() && !industries.includes(industryInput.trim())) {
      setIndustries([...industries, industryInput.trim()]);
      setIndustryInput("");
    }
  };

  const handleRemoveIndustry = (industry: string) => {
    setIndustries(industries.filter(i => i !== industry));
  };

  const handleAddWork = () => {
    if (workExperience.length < 3) {
      setWorkExperience([...workExperience, { ...EMPTY_WORK }]);
    }
  };

  const handleUpdateWork = (index: number, field: string, value: any) => {
    const updated = [...workExperience];
    updated[index] = { ...updated[index], [field]: value };
    if (field === "current" && value === true) {
      updated[index].endDate = "";
    }
    setWorkExperience(updated);
  };

  const handleRemoveWork = (index: number) => {
    setWorkExperience(workExperience.filter((_, i) => i !== index));
  };

  const handleUpdateEducation = (index: number, field: string, value: any) => {
    const updated = [...education];
    updated[index] = { ...updated[index], [field]: value };
    setEducation(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSaveSuccess(false);

    const data = {
      email,
      full_name: fullName,
      phone,
      location,
      linkedin_url: linkedin,
      portfolio_url: portfolio,
      work_authorization: workAuth,
      current_title: jobTitle,
      experience_level: expLevel,
      years_experience: parseInt(String(yearsExp)) || null,
      skills,
      industries,
      work_experience: workExperience,
      education,
      job_titles_seeking: titlesSeeking.split(",").map((s: string) => s.trim()).filter(Boolean),
      remote_preference: remotePref,
      salary_expectation: salary,
      preferred_locations: preferredLocations.split(",").map((s: string) => s.trim()).filter(Boolean),
    };

    try {
      await saveProfile(data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to save profile.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>This context is used to accurately represent you in agent interactions.</CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-10">
          {/* Personal Info */}
          <section>
            <h4 className="text-sm font-bold text-text-primary mb-4">Personal Info</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Faizan Ali" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="faizan@jsmastery.pro" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 000-0000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" name="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input id="linkedin" name="linkedin" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/in/faizan" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio / GitHub</Label>
                <Input id="portfolio" name="portfolio" value={portfolio} onChange={(e) => setPortfolio(e.target.value)} placeholder="https://github.com/jsmastery" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="auth">Work Authorization</Label>
                <Select id="auth" name="auth" value={workAuth} onChange={(e) => setWorkAuth(e.target.value)}>
                  <option value="citizen">Citizen</option>
                  <option value="permanent_resident">Permanent Resident</option>
                  <option value="visa_required">Visa Required</option>
                </Select>
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* Professional Info */}
          <section>
            <h4 className="text-sm font-bold text-text-primary mb-4">Professional Info</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="jobTitle">Current/Recent Job Title</Label>
                <Input id="jobTitle" name="jobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Frontend Engineer" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expLevel">Experience Level</Label>
                <Select id="expLevel" name="expLevel" value={expLevel} onChange={(e) => setExpLevel(e.target.value)}>
                  <option value="junior">Junior</option>
                  <option value="mid">Mid</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="yearsExp">Years of Experience</Label>
                <Input id="yearsExp" name="yearsExp" type="number" value={yearsExp} onChange={(e) => setYearsExp(e.target.value)} placeholder="4" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="skills">Skills</Label>
                <div className="flex gap-2">
                  <Input 
                    id="skills" 
                    placeholder="Add a skill" 
                    className="flex-1"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                  />
                  <Button variant="secondary" type="button" onClick={handleAddSkill}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {skills.map((skill) => (
                    <div key={skill} className="inline-flex items-center gap-1 bg-surface-secondary border border-border px-2 py-1 rounded-md text-xs font-medium text-text-primary">
                      {skill}
                      <button type="button" onClick={() => handleRemoveSkill(skill)} className="text-text-muted hover:text-text-primary">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="industries">Industries Worked In (Optional)</Label>
                <div className="flex gap-2">
                  <Input 
                    id="industries" 
                    placeholder="E.g. FinTech, Healthcare" 
                    className="flex-1"
                    value={industryInput}
                    onChange={(e) => setIndustryInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddIndustry();
                      }
                    }}
                  />
                  <Button variant="secondary" type="button" onClick={handleAddIndustry}>Add</Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {industries.map((industry) => (
                    <div key={industry} className="inline-flex items-center gap-1 bg-surface-secondary border border-border px-2 py-1 rounded-md text-xs font-medium text-text-primary">
                      {industry}
                      <button type="button" onClick={() => handleRemoveIndustry(industry)} className="text-text-muted hover:text-text-primary">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <hr className="border-border" />

          {/* Work Experience */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-text-primary">Work Experience</h4>
              {workExperience.length < 3 && (
                <button type="button" onClick={handleAddWork} className="text-accent text-sm font-medium flex items-center gap-1 hover:text-accent-dark">
                  <Plus className="h-4 w-4" />
                  Add role
                </button>
              )}
            </div>
            
            <div className="space-y-6">
              {workExperience.map((work, index) => (
                <div key={index} className="bg-surface-secondary/50 border border-border rounded-xl p-4 md:p-6 space-y-4 relative">
                  {workExperience.length > 1 && (
                    <button type="button" onClick={() => handleRemoveWork(index)} className="absolute top-4 right-4 text-text-muted hover:text-error">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="space-y-2">
                      <Label>Company Name</Label>
                      <Input 
                        value={work.company} 
                        onChange={(e) => handleUpdateWork(index, "company", e.target.value)} 
                        placeholder="Company Name" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Job Title</Label>
                      <Input 
                        value={work.title} 
                        onChange={(e) => handleUpdateWork(index, "title", e.target.value)} 
                        placeholder="Job Title" 
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input 
                        value={work.startDate} 
                        onChange={(e) => handleUpdateWork(index, "startDate", e.target.value)} 
                        placeholder="E.g. January 2022" 
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>End Date</Label>
                        <label className="flex items-center gap-2 text-xs font-medium text-text-primary cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="rounded border-border text-accent focus:ring-accent" 
                            checked={work.current}
                            onChange={(e) => handleUpdateWork(index, "current", e.target.checked)}
                          />
                          Currently working here
                        </label>
                      </div>
                      <Input 
                        value={work.endDate} 
                        onChange={(e) => handleUpdateWork(index, "endDate", e.target.value)} 
                        placeholder={work.current ? "Present" : "E.g. December 2023"} 
                        disabled={work.current} 
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label>Key Responsibilities</Label>
                      <Textarea 
                        value={work.responsibilities} 
                        onChange={(e) => handleUpdateWork(index, "responsibilities", e.target.value)} 
                        placeholder="Describe your role" 
                      />
                    </div>
                  </div>
                </div>
              ))}
              {workExperience.length === 0 && (
                <div className="text-center py-8 text-text-muted text-sm">
                  No work experience added yet.{" "}
                  <button type="button" onClick={handleAddWork} className="text-accent hover:underline">
                    Add your first role
                  </button>
                </div>
              )}
            </div>
          </section>

          <hr className="border-border" />

          {/* Education */}
          <section>
            <h4 className="text-sm font-bold text-text-primary mb-4">Education</h4>
            {education.map((edu, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-2">
                  <Label>Highest Degree</Label>
                  <Select 
                    value={edu.degree} 
                    onChange={(e) => handleUpdateEducation(index, "degree", e.target.value)}
                  >
                    <option value="high_school">High School</option>
                    <option value="bachelors">Bachelor&apos;s</option>
                    <option value="masters">Master&apos;s</option>
                    <option value="phd">PhD</option>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Field of Study</Label>
                  <Input 
                    value={edu.field} 
                    onChange={(e) => handleUpdateEducation(index, "field", e.target.value)} 
                    placeholder="E.g. Computer Science" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Institution Name</Label>
                  <Input 
                    value={edu.institution} 
                    onChange={(e) => handleUpdateEducation(index, "institution", e.target.value)} 
                    placeholder="E.g. State University" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Graduation Year</Label>
                  <Input 
                    value={edu.gradYear} 
                    onChange={(e) => handleUpdateEducation(index, "gradYear", e.target.value)} 
                    placeholder="YYYY" 
                  />
                </div>
              </div>
            ))}
          </section>

          <hr className="border-border" />

          {/* Job Preferences */}
          <section>
            <h4 className="text-sm font-bold text-text-primary mb-4">Job Preferences</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="titlesSeeking">Job Titles Seeking</Label>
                <Input 
                  id="titlesSeeking" 
                  name="titlesSeeking" 
                  value={titlesSeeking}
                  onChange={(e) => setTitlesSeeking(e.target.value)}
                  placeholder="Comma separated" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="remotePref">Remote Preference</Label>
                <Select id="remotePref" name="remotePref" value={remotePref} onChange={(e) => setRemotePref(e.target.value)}>
                  <option value="any">Any</option>
                  <option value="remote">Remote Only</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">On-site</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="salary">Salary Expectation (Optional)</Label>
                <Input id="salary" name="salary" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="E.g. $120k+" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="preferredLocations">Preferred Locations (Optional)</Label>
                <Input 
                  id="preferredLocations" 
                  name="preferredLocations" 
                  value={preferredLocations}
                  onChange={(e) => setPreferredLocations(e.target.value)}
                  placeholder="Comma separated E.g. New York, London" 
                />
              </div>
            </div>
          </section>
          
          {/* Save Button */}
          {error && <p className="text-sm text-error">{error}</p>}
          {saveSuccess && <p className="text-sm text-success">Profile saved successfully!</p>}
          <Button variant="primary" type="submit" disabled={isSaving} fullWidth className="h-12 mt-4 text-base">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
            {isSaving ? "Saving..." : "Save Profile"}
          </Button>
        </CardContent>
      </form>
    </Card>
  );
}
