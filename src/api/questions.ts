import {
  Question,
  QuestionCategory,
  QuestionSubCategory,
} from '../types';
import {apiFetch} from './client';

export type ApiChoice = {
  id: string;
  text: string;
};

export type ApiQuestionImage = {
  public_id: string;
  url: string;
};

export type ApiQuestion = {
  id: string;
  category: QuestionCategory;
  sub_category: QuestionSubCategory;
  question: string;
  choices: ApiChoice[];
  answer: string;
  explanation: string;
  field_of_study: string;
  images?: ApiQuestionImage[];
  created_at?: string;
  updated_at?: string;
};

export type ApprovedQuestionsResponse = {
  count: number;
  items: ApiQuestion[];
};

const CHOICE_ORDER = ['A', 'B', 'C', 'D', 'E', 'F'];

export function mapApiQuestion(item: ApiQuestion): Question {
  const choices = [...(item.choices ?? [])].sort((a, b) => {
    const ai = CHOICE_ORDER.indexOf(a.id.toUpperCase());
    const bi = CHOICE_ORDER.indexOf(b.id.toUpperCase());
    return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  });

  const answerId = (item.answer ?? '').toUpperCase();
  let correctIndex = choices.findIndex(c => c.id.toUpperCase() === answerId);
  if (correctIndex < 0) {
    correctIndex = choices.length ? 0 : -1;
  }

  return {
    id: item.id,
    category: item.category,
    subCategory: item.sub_category ?? 'written_exam',
    fieldOfStudy: item.field_of_study,
    stem: item.question,
    options: choices.map(c => c.text),
    correctIndex,
    explanation: item.explanation,
    images: (item.images ?? [])
      .filter(image => Boolean(image?.url))
      .map(image => ({
        publicId: image.public_id,
        url: image.url,
      })),
    verified: true,
  };
}

export async function fetchApprovedQuestions(): Promise<Question[]> {
  const data = await apiFetch<ApprovedQuestionsResponse>(
    '/api/v1/questions/approved',
  );
  return (data.items ?? []).map(mapApiQuestion);
}

/** Map Home track keys (e.g. cabin) to API categories (cabin_crew). */
export function trackKeyToCategory(
  trackKey: string,
): QuestionCategory | undefined {
  switch (trackKey) {
    case 'pilot':
      return 'pilot';
    case 'cabin':
    case 'cabin_crew':
      return 'cabin_crew';
    case 'marketing':
      return 'marketing';
    case 'amt':
      return 'amt';
    default:
      return undefined;
  }
}

export function questionTypeToSubCategory(
  key: 'written' | 'interview' | 'language',
): QuestionSubCategory {
  switch (key) {
    case 'interview':
      return 'interview';
    case 'language':
      return 'language_proficiency';
    case 'written':
    default:
      return 'written_exam';
  }
}
