export type JobCategory =
  | 'cabin_crew'
  | 'trainee_pilot'
  | 'aircraft_maintenance'
  | 'information_technology'
  | 'engineering'
  | 'finance_admin'
  | 'customer_service'
  | 'other';

export type AppIconKey =
  | 'home'
  | 'learn'
  | 'practice'
  | 'progress'
  | 'profile'
  | 'bell'
  | 'refresh'
  | 'flame'
  | 'timer'
  | 'mic'
  | 'book'
  | 'brain'
  | 'globe'
  | 'plane'
  | 'wrench'
  | 'compass'
  | 'numbers'
  | 'laptop'
  | 'settings'
  | 'handshake'
  | 'target'
  | 'briefcase'
  | 'award'
  | 'users'
  | 'message'
  | 'graduation'
  | 'chevronRight'
  | 'inbox'
  | 'help';

export type QuestionCategory =
  | 'pilot'
  | 'cabin_crew'
  | 'marketing'
  | 'amt';

export type QuestionSubCategory =
  | 'interview'
  | 'written_exam'
  | 'language_proficiency';

export interface QuestionImage {
  publicId: string;
  url: string;
}

export interface Question {
  id: string;
  category: QuestionCategory;
  subCategory: QuestionSubCategory;
  fieldOfStudy: string;
  stem: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  images: QuestionImage[];
  bookmarked?: boolean;
  verified?: boolean;
}

export interface ExamAttempt {
  id: string;
  examId?: string;
  title: string;
  category?: QuestionCategory;
  subCategory?: QuestionSubCategory;
  scorePercent: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeSpentSeconds: number;
  date: string;
  questionIds: string[];
  answers: Record<string, number | null>;
  categoryBreakdown: {key: string; label: string; percent: number}[];
}

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  CareerSetup: undefined;
  MainTabs: undefined;
  PracticeSession: {
    category?: QuestionCategory;
    subCategory?: QuestionSubCategory;
    mode?: 'practice' | 'challenge' | 'bookmarks';
  };
  ExamMode: {trackKey: string; trackLabel: string};
  StudyQuestionType: {trackKey: string; trackLabel: string};
  MockSetup: {
    examId?: string;
    category?: QuestionCategory;
    subCategory?: QuestionSubCategory;
    trackLabel?: string;
  };
  MockExam: {
    examId?: string;
    category?: QuestionCategory;
    subCategory?: QuestionSubCategory;
    durationMinutes?: number;
  };
  ExamResults: {attemptId: string};
  AnswerReview: {attemptId: string};
  Interview: undefined;
  InterviewCategory: {categoryId: string};
  Bookmarks: undefined;
  Notifications: undefined;
  EditProfile: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Learn: undefined;
  Practice: undefined;
  Progress: undefined;
  Profile: undefined;
};
