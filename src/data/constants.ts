import {AppIconKey, JobCategory, QuestionCategory} from '../types';

export const disclaimer =
  'Ethio Exam Prep is an independent study platform. It is not affiliated with, endorsed by, or an official product of Ethiopian Airlines.';

export const QUESTION_CATEGORIES: {
  id: QuestionCategory;
  name: string;
  description: string;
  icon: AppIconKey;
}[] = [
  {
    id: 'pilot',
    name: 'Pilot',
    description: 'Flight aptitude and aviation basics',
    icon: 'plane',
  },
  {
    id: 'cabin_crew',
    name: 'Cabin Crew',
    description: 'Service, safety and passenger care',
    icon: 'users',
  },
  {
    id: 'marketing',
    name: 'Marketing',
    description: 'Brand, sales and communication',
    icon: 'briefcase',
  },
  {
    id: 'amt',
    name: 'AMT',
    description: 'Aircraft maintenance and systems',
    icon: 'wrench',
  },
];

export const jobCategories: {
  id: JobCategory;
  title: string;
  description: string;
  icon: AppIconKey;
  questionCategory?: QuestionCategory;
}[] = [
  {
    id: 'cabin_crew',
    title: 'Cabin Crew',
    description: 'Passenger service & safety roles',
    icon: 'plane',
    questionCategory: 'cabin_crew',
  },
  {
    id: 'trainee_pilot',
    title: 'Trainee Pilot',
    description: 'Flight training pathway',
    icon: 'plane',
    questionCategory: 'pilot',
  },
  {
    id: 'aircraft_maintenance',
    title: 'Aircraft Maintenance',
    description: 'Technical aircraft systems',
    icon: 'wrench',
    questionCategory: 'amt',
  },
  {
    id: 'information_technology',
    title: 'Information Technology',
    description: 'Systems, software & networks',
    icon: 'laptop',
  },
  {
    id: 'engineering',
    title: 'Engineering',
    description: 'Aviation & ground engineering',
    icon: 'settings',
  },
  {
    id: 'finance_admin',
    title: 'Finance & Administration',
    description: 'Finance, HR and operations',
    icon: 'numbers',
  },
  {
    id: 'customer_service',
    title: 'Customer Service',
    description: 'Airport & passenger support',
    icon: 'handshake',
  },
  {
    id: 'other',
    title: 'Other Positions',
    description: 'Additional career tracks',
    icon: 'target',
    questionCategory: 'marketing',
  },
];

export function categoryDisplayName(category?: QuestionCategory | string) {
  if (!category) {
    return 'Exam';
  }
  const known = QUESTION_CATEGORIES.find(c => c.id === category);
  if (known) {
    return known.name;
  }
  return category
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
