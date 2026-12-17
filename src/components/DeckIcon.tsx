import {
  Flame,
  HeartHandshake,
  Sparkles,
  Timer,
  Users,
  Zap,
  type LucideIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Flame,
  Users,
  Timer,
  HeartHandshake,
  Sparkles,
  Zap,
};

export function DeckIcon({
  name,
  className = 'w-5 h-5',
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const IconComponent = ICON_MAP[name] ?? Sparkles;
  return <IconComponent className={className} style={style} aria-hidden="true" />;
}
