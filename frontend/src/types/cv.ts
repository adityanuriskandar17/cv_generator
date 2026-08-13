export interface Experience {
  id?: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current: boolean;
  bullets: string[];
}

export interface Education {
  id?: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  gpa?: string;
}

export interface Skill {
  id?: string;
  name: string;
  category?: string;
}

export interface Certification {
  id?: string;
  name: string;
  issuer?: string;
  date?: string;
}

export interface Language {
  id?: string;
  name: string;
  proficiency?: string;
}

export interface Project {
  id?: string;
  name: string;
  description?: string;
  link?: string;
  techStack?: string;
  bullets: string[];
}

export interface CvFormValues {
  title: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  summary?: string;
  experiences: Experience[];
  educations: Education[];
  skills: Skill[];
  certifications: Certification[];
  languages: Language[];
  projects: Project[];
}

export interface CvRecord extends CvFormValues {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export const emptyCv: CvFormValues = {
  title: 'My CV',
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  website: '',
  summary: '',
  experiences: [],
  educations: [],
  skills: [],
  certifications: [],
  languages: [],
  projects: [],
};
