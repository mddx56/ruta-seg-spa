import {
  Activity,
  AreaChart,
  Bell,
  Building2,
  Bus,
  Ban,
  Car,
  CarTaxiFront,
  CircleDollarSign,
  Container,
  Database,
  DollarSign,
  Gem,
  Handshake, Leaf,
  History,
  LocateFixed,
  PiggyBank,
  RefreshCcw,
  Repeat,
  SatelliteDish,
  //Rabbit,
  Settings,
  TicketCheck,
  TruckIcon,
  Users,
  Warehouse,
  MapPin,
  MapPinned,
  Wrench,
  Smartphone,
  ShieldCheck,
  UserCog,
  ScrollText,
  LayoutTemplate,
  KeyRound,
  ListTree,
} from "lucide-react";
import { JSX } from "react";

export interface NavLink {
  title: string;
  label?: string;
  href: string;
  icon: JSX.Element;
  superAdminOnly?: boolean;
}

export interface SideLink extends NavLink {
  sub?: NavLink[];
}

export const sidelinks: SideLink[] = [
  {
    title: "Dashboard",
    label: "",
    href: "/dashboard",
    icon: <Leaf />,
  },
  {
    title: "Monitoreo",
    label: "",
    href: "/maps",
    icon: <LocateFixed />,
  },
  {
    title: "Historial",
    label: "",
    href: "/history",
    icon: <History />,
  },
  {
    title: "Posiciones",
    label: "",
    href: "/positions",
    icon: <MapPinned />,
  },
  {
    title: "Ventas",
    label: "",
    href: "/sales",
    icon: <DollarSign />,
    sub: [
      {
        title: "Suscripciones",
        label: "",
        href: "/#",
        icon: <Handshake />,
      },
      {
        title: "Cupones",
        label: "",
        href: "/#",
        icon: <TicketCheck />,
      },
      {
        title: "Descuentos",
        label: "",
        href: "/#",
        icon: <PiggyBank />,
      },
      {
        title: "Planes",
        label: "",
        href: "/#",
        icon: <Gem />,
      },
    ],
  },
  {
    title: "Usuarios",
    label: "",
    href: "/users",
    icon: <Users />,
  },
  {
    title: "Dispositivos",
    label: "",
    href: "/devices",
    icon: <SatelliteDish />,
  },
  {
    title: "Instalaciones",
    label: "",
    href: "/device-installations",
    icon: <Wrench />,
  },
  {
    title: "Gestión Flota",
    label: "",
    href: "/requests",
    icon: <TruckIcon />,
    sub: [
      {
        title: "Marcas",
        label: "",
        href: "/makes",
        icon: <Warehouse />,
      },
      {
        title: "Modelos",
        label: "",
        href: "/models",
        icon: <Container />,
      },
      {
        title: "Tipos",
        label: "",
        href: "/vehicle-types",
        icon: <CarTaxiFront />,
      },
      {
        title: "Vehiculos",
        label: "",
        href: "/vehicles",
        icon: <Car />,
      },
    ],
  },
  {
    title: "Micros",
    label: "",
    href: "/micros/live-map",
    icon: <Bus />,
    sub: [
      {
        title: "Mapa en Vivo",
        label: "",
        href: "/micros/live-map",
        icon: <LocateFixed />,
      },
      {
        title: "Rutas",
        label: "",
        href: "/micros/routes",
        icon: <Repeat />,
      },
      {
        title: "Geocercas",
        label: "",
        href: "/micros/geofences",
        icon: <MapPin />,
      },
      {
        title: "Tarifas",
        label: "",
        href: "/micros/fares",
        icon: <CircleDollarSign />,
      },
      {
        title: "Asignaciones",
        label: "",
        href: "/micros/assignments",
        icon: <Container />,
      },
      {
        title: "Vueltas",
        label: "",
        href: "/micros/laps",
        icon: <RefreshCcw />,
      },
      {
        title: "Multas",
        label: "",
        href: "/micros/fines",
        icon: <Ban />,
      },
    ],
  },
  {
    title: "Alarmas",
    label: "",
    href: "/alarms",
    icon: <Bell />,
    sub: [
      {
        title: "Tipos de Alarma",
        label: "",
        href: "/alarm-types",
        icon: <Bell />,
      },
      {
        title: "Reglas",
        label: "",
        href: "/alarm-rules",
        icon: <Wrench />,
      },
    ],
  },
  {
    title: "Analisis",
    label: "",
    href: "/analysis",
    icon: <AreaChart />,
  },
  {
    title: "Configuraciones",
    label: "",
    href: "/settings",
    icon: <Settings />,
  },
  {
    title: "Log Socket",
    label: "",
    href: "/log-socket",
    icon: <Activity />,
  },
  {
    title: "Geocercas",
    label: "",
    href: "/geocercas",
    icon: <MapPin />,
  },
  {
    title: "Versión App",
    label: "",
    href: "/app-version",
    icon: <Smartphone />,
  },
  {
    title: "Backup",
    label: "",
    href: "/backup",
    icon: <Database />,
  },
  {
    title: "Notificaciones",
    label: "",
    href: "/notifications",
    icon: <Bell />,
  },
  {
    title: "Empresas",
    label: "",
    href: "/tenants",
    icon: <Building2 />,
  },
  {
    title: "Administración",
    label: "",
    href: "/iam/roles",
    icon: <ShieldCheck />,
    sub: [
      { title: "Roles", label: "", href: "/iam/roles", icon: <KeyRound /> },
      { title: "Usuarios y roles", label: "", href: "/iam/users", icon: <UserCog /> },
      { title: "Auditoría", label: "", href: "/iam/audit", icon: <ScrollText /> },
      { title: "Plantillas de rol", label: "", href: "/platform/templates", icon: <LayoutTemplate />, superAdminOnly: true },
      { title: "Acceso por empresa", label: "", href: "/platform/access", icon: <Building2 />, superAdminOnly: true },
      { title: "Catálogo", label: "", href: "/platform/catalog", icon: <ListTree />, superAdminOnly: true },
      { title: "Auditoría global", label: "", href: "/platform/audit", icon: <ScrollText />, superAdminOnly: true },
    ],
  },
];
