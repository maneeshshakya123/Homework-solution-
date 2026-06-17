export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface SolvedSession {
  id: string;
  title: string;
  prompt: string;
  image: string; // Base64 encoded string
  subject: string;
  tutorMode: string;
  solution: string;
  chatHistory: ChatMessage[];
  date: string;
}

export type SubjectType = "Math" | "Science" | "Chemistry" | "History" | "Literature" | "Coding" | "Economics" | "General";

export type TutorModeType = "step-by-step" | "socratic" | "direct" | "practice";

export interface SubjectConfig {
  id: SubjectType;
  name: string;
  iconName: string;
  colorClass: string;
  bgLight: string;
  borderClass: string;
  placeholderText: string;
}

export interface TutorModeConfig {
  id: TutorModeType;
  name: string;
  description: string;
  iconName: string;
  badgeColor: string;
}
