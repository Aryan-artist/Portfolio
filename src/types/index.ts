export type ProjectPreview = "videotweet" | "chatapp" | "bittree" | "passop";

export interface Project {
  id: string;
  title: string;
  kind: string;
  summary: string;
  techStack: string[];
  highlights: string[];
  liveUrl?: string;
  githubUrl?: string;
  preview: ProjectPreview;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  leetcode?: string;
  email: string;
}

export interface Role {
  title: string;
  period: string;
}

export interface Leadership {
  organization: string;
  organizationUrl?: string;
  period: string;
  roles: Role[];
  points: string[];
}

export interface Education {
  degree: string;
  institution: string;
  period: string;
  grade?: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface Resume {
  name: string;
  title: string;
  location: string;
  tagline: string;
  bio: string[];
  status: string;
  skillGroups: SkillGroup[];
  leadership: Leadership[];
  achievements: { title: string; detail: string; url?: string }[];
  education: Education[];
  socialLinks: SocialLinks;
}
