import {
  Activity,
  AreaChart,
  Bell,
  Car,
  CarTaxiFront,
  Container,
  Database,
  DollarSign,
  Gem,
  Handshake, Leaf,
  History,
  LocateFixed,
  PiggyBank,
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
} from "lucide-react";
import { JSX } from "react";

export interface NavLink {
  title: string;
  label?: string;
  href: string;
  icon: JSX.Element;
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
];
