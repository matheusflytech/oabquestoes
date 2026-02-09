import {
  Scale, BookOpen, Landmark, Building2, Receipt, Users, FileText,
  ShieldAlert, Search, HardHat, ClipboardList, Briefcase, ShoppingCart,
  Heart, Globe, Leaf, Baby, PiggyBank, HeartPulse, Vote, LucideIcon
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  Scale, BookOpen, Landmark, Building2, Receipt, Users, FileText,
  ShieldAlert, Search, HardHat, ClipboardList, Briefcase, ShoppingCart,
  Heart, Globe, Leaf, Baby, PiggyBank, HeartPulse, Vote,
};

interface SubjectIconProps {
  iconName: string;
  className?: string;
}

const SubjectIcon = ({ iconName, className = "w-5 h-5" }: SubjectIconProps) => {
  const Icon = iconMap[iconName] || Scale;
  return <Icon className={className} />;
};

export default SubjectIcon;
