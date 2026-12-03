'use client';

import {
  House,
  Heart,
  Scissors,
  Pencil,
  BookOpen,
  Key,
  Fish,
  Leaf,
  Laptop,
  Rocket,
  MusicNote,
  Cpu,
  Briefcase,
  FileText,
  Medal,
  Star,
  Shield,
  Dog,
} from '@phosphor-icons/react';
import { normalizeSymbol } from '@/lib/symbols';

export const SYMBOL_OPTIONS = [
  { id: 'laptop', label: 'Laptop', Icon: Laptop },
  { id: 'cpu', label: 'Hardware / CPU', Icon: Cpu },
  { id: 'rocket', label: 'Rocket', Icon: Rocket },
  { id: 'leaf', label: 'Eco / Leaf', Icon: Leaf },
  { id: 'book', label: 'Book', Icon: BookOpen },
  { id: 'music', label: 'Music', Icon: MusicNote },
  { id: 'award', label: 'Award', Icon: Medal },
  { id: 'star', label: 'Star', Icon: Star },
  { id: 'house', label: 'Building', Icon: House },
  { id: 'heart', label: 'Heart', Icon: Heart },
  { id: 'briefcase', label: 'Business', Icon: Briefcase },
  { id: 'file-text', label: 'Research', Icon: FileText },
  { id: 'pencil', label: 'Design', Icon: Pencil },
  { id: 'scissor', label: 'Craft', Icon: Scissors },
  { id: 'key', label: 'Key', Icon: Key },
  { id: 'fish', label: 'Water / Bio', Icon: Fish },
  { id: 'shield', label: 'Shield', Icon: Shield },
  { id: 'dog', label: 'Mascot', Icon: Dog },
];

export { normalizeSymbol };

export function ProjectSymbolIcon({ symbol, className = 'w-5 h-5' }: { symbol?: string | null; className?: string }) {
  const norm = normalizeSymbol(symbol || undefined);
  const matched = SYMBOL_OPTIONS.find((s) => s.id === norm);
  const IconComponent = matched ? matched.Icon : Medal;
  return <IconComponent className={className} weight="regular" />;
}
