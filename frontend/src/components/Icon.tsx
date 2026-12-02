import type { LucideProps } from 'lucide-react';
import { Activity,BadgeCheck,BarChart3,Bell,BellRing,BookOpen,Boxes,Briefcase,Building,Building2,Calculator,CalendarCheck,CalendarClock,CalendarDays,ClipboardCheck,CreditCard,FileCheck,FileText,FolderLock,Gauge,GitPullRequest,HandCoins,Handshake,HeartHandshake,History,Hotel,IdCard,KeyRound,Landmark,Laptop,LayoutDashboard,LifeBuoy,ListChecks,ListTree,Lock,Mail,MessageCircle,MessageSquare,MonitorSmartphone,Network,PhoneCall,PiggyBank,Plane,RadioTower,Receipt,RefreshCw,Repeat,Router,ScanBarcode,ScanText,ScrollText,ShieldCheck,ShoppingCart,Smartphone,Store,Table,Ticket,Truck,Upload,UserCheck,UserCircle,Users,Wallet,Warehouse,Wifi,Code2,Cpu,Globe2,PenTool,Workflow,Cloud,Megaphone,Search,Layers,Rocket,Target,Eye,Award,Sparkles,Zap,Server,Database,HeartPulse,Send,Smile,Clock } from 'lucide-react';

/** Icons referenced by name from the content files. Add new names here when content uses them. */
const map = { Activity,BadgeCheck,BarChart3,Bell,BellRing,BookOpen,Boxes,Briefcase,Building,Building2,Calculator,CalendarCheck,CalendarClock,CalendarDays,ClipboardCheck,CreditCard,FileCheck,FileText,FolderLock,Gauge,GitPullRequest,HandCoins,Handshake,HeartHandshake,History,Hotel,IdCard,KeyRound,Landmark,Laptop,LayoutDashboard,LifeBuoy,ListChecks,ListTree,Lock,Mail,MessageCircle,MessageSquare,MonitorSmartphone,Network,PhoneCall,PiggyBank,Plane,RadioTower,Receipt,RefreshCw,Repeat,Router,ScanBarcode,ScanText,ScrollText,ShieldCheck,ShoppingCart,Smartphone,Store,Table,Ticket,Truck,Upload,UserCheck,UserCircle,Users,Wallet,Warehouse,Wifi,Code2,Cpu,Globe2,PenTool,Workflow,Cloud,Megaphone,Search,Layers,Rocket,Target,Eye,Award,Sparkles,Zap,Server,Database,HeartPulse,Send,Smile,Clock };

export type IconName = keyof typeof map;

export function Icon({ name, ...rest }: { name: string } & LucideProps) {
  const C = map[name as IconName] ?? map.Code2;
  return <C aria-hidden="true" {...rest} />;
}
