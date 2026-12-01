import React from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Brain,
  Briefcase,
  ChartColumn,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Compass,
  Flame,
  Globe,
  GraduationCap,
  Handshake,
  Heart,
  Home,
  Inbox,
  Laptop,
  LayoutGrid,
  LucideIcon,
  MessageCircle,
  Mic,
  Plane,
  RefreshCw,
  Settings,
  Target,
  Timer,
  Users,
  User,
  Wrench,
} from 'lucide-react-native';
import {colors} from '../theme';

export const iconMap = {
  home: Home,
  learn: BookOpen,
  practice: ClipboardList,
  progress: ChartColumn,
  profile: User,
  heart: Heart,
  grid: LayoutGrid,
  bell: Bell,
  refresh: RefreshCw,
  flame: Flame,
  timer: Timer,
  mic: Mic,
  book: BookOpen,
  brain: Brain,
  globe: Globe,
  plane: Plane,
  wrench: Wrench,
  compass: Compass,
  numbers: ChartColumn,
  laptop: Laptop,
  settings: Settings,
  handshake: Handshake,
  target: Target,
  briefcase: Briefcase,
  award: Award,
  users: Users,
  message: MessageCircle,
  graduation: GraduationCap,
  chevronRight: ChevronRight,
  inbox: Inbox,
  help: CircleHelp,
} as const;

export type AppIconName = keyof typeof iconMap;

type Props = {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function Icon({
  name,
  size = 22,
  color = colors.text,
  strokeWidth = 2,
}: Props) {
  const Cmp: LucideIcon = iconMap[name] ?? CircleHelp;
  return <Cmp size={size} color={color} strokeWidth={strokeWidth} />;
}
