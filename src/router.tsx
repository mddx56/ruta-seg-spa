import React from "react";
import { createBrowserRouter, redirect } from "react-router-dom";
import GeneralError from "./pages/errors/general-error";
import NotFoundError from "./pages/errors/not-fount-error";
import MaintenanceError from "./pages/errors/maintenance-error";
import ProtectedRoute from "./components/protected-route";
import { NuqsAdapter } from "nuqs/adapters/react-router/v6";
import { useAuthStore } from "@/stores/auth-store";
import { currentAccessToken } from "@/lib/session";

const redirectIfAuthenticated = () => {
  const { isAuthenticated } = useAuthStore.getState();
  return isAuthenticated && currentAccessToken() ? redirect("/") : null;
};

const router = createBrowserRouter([
  {
    path: "/about",
    lazy: async () => ({
      Component: (await import("./pages/About")).default,
    }),
  },
  {
    path: "/login",
    loader: redirectIfAuthenticated,
    lazy: async () => {
      const SignIn = await import("./pages/auth/sign-in");
      return { Component: SignIn.default };
    },
  },
  {
    path: "/reset-password",
    lazy: async () => ({
      Component: (await import("./pages/auth/reset-password")).default,
    }),
  },
  {
    path: "/auth/google/callback",
    lazy: async () => ({
      Component: (await import("./pages/auth/google-callback")).default,
    }),
  },
  // Main - Protected Routes
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <NuqsAdapter>
          <AppShell />
        </NuqsAdapter>
      </ProtectedRoute>
    ),
    errorElement: <GeneralError />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("./components/role-redirect")).default,
        }),
      },
      {
        path: "dashboard",
        lazy: async () => ({
          Component: (await import("./pages/dashboard")).default,
        }),
      },
      {
        path: "makes",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/makes")).default,
        }),
      },
      {
        path: "vehicle-types",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/vehicle-types")).default,
        }),
      },
      {
        path: "my-vehicles",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/my-vehicles")).default,
        }),
      },
      {
        path: "vehicle-subtypes",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/subtypes")).default,
        }),
      },
      {
        path: "vehicle-colors",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/colors")).default,
        }),
      },
      {
        path: "models",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/model")).default,
        }),
      },
      {
        path: "vehicles/:id?",
        lazy: async () => ({
          Component: (await import("./pages/vehicles/vehicles")).default,
        }),
      },
      {
        path: "devices",
        lazy: async () => ({
          Component: (await import("./pages/devices")).default,
        }),
      },
      {
        path: "users/:id?",
        lazy: async () => ({
          Component: (await import("./pages/users")).default,
        }),
      },
      {
        path: "maps",
        lazy: async () => ({
          Component: (await import("./pages/maps")).default,
        }),
      },
      {
        path: "history",
        lazy: async () => ({
          Component: (await import("./pages/history")).default,
        }),
      },
      {
        path: "positions",
        lazy: async () => ({
          Component: (await import("./pages/positions")).default,
        }),
      },
      {
        path: "settings",
        lazy: async () => ({
          Component: (await import("./pages/settings")).default,
        }),
      },
      {
        path: "analysis",
        lazy: async () => ({
          Component: (await import("./pages/analysis")).default,
        }),
      },
      {
        path: "log-socket",
        lazy: async () => ({
          Component: (await import("./pages/log-socket")).default,
        }),
      },
      {
        path: "geocercas",
        lazy: async () => ({
          Component: (await import("./pages/geocercas")).default,
        }),
      },
      {
        path: "device-installations",
        lazy: async () => ({
          Component: (await import("./pages/device-installations")).default,
        }),
      },
      {
        path: "app-version",
        lazy: async () => ({
          Component: (await import("./pages/app-version")).default,
        }),
      },
      {
        path: "backup",
        lazy: async () => ({
          Component: (await import("./pages/backup")).default,
        }),
      },
      {
        path: "notifications",
        lazy: async () => ({
          Component: (await import("./pages/notifications")).default,
        }),
      },
      {
        path: "tenants",
        lazy: async () => ({
          Component: (await import("./pages/tenants")).default,
        }),
      },
      {
        path: "iam/roles",
        lazy: async () => ({
          Component: (await import("./pages/iam/roles")).default,
        }),
      },
      {
        path: "iam/roles/:id",
        lazy: async () => ({
          Component: (await import("./pages/iam/role-editor")).default,
        }),
      },
      {
        path: "iam/users",
        lazy: async () => ({
          Component: (await import("./pages/iam/user-roles")).default,
        }),
      },
      {
        path: "iam/simulator",
        lazy: async () => ({
          Component: (await import("./pages/iam/simulator")).default,
        }),
      },
      {
        path: "iam/audit",
        lazy: async () => ({
          Component: (await import("./pages/iam/audit")).default,
        }),
      },
      {
        path: "platform/templates",
        lazy: async () => ({
          Component: (await import("./pages/iam/roles")).PlatformTemplatesPage,
        }),
      },
      {
        path: "platform/templates/:id",
        lazy: async () => ({
          Component: (await import("./pages/iam/role-editor")).PlatformTemplateEditorPage,
        }),
      },
      {
        path: "platform/access",
        lazy: async () => ({
          Component: (await import("./pages/iam/tenant-access")).default,
        }),
      },
      {
        path: "platform/catalog",
        lazy: async () => ({
          Component: (await import("./pages/iam/catalog")).default,
        }),
      },
      {
        path: "platform/audit",
        lazy: async () => ({
          Component: (await import("./pages/iam/audit")).PlatformAuditPage,
        }),
      },
      {
        path: "profile",
        lazy: async () => ({
          Component: (await import("./pages/profile")).default,
        }),
      },
      {
        path: "alarm-events",
        lazy: async () => ({
          Component: (await import("./pages/alarm-events")).default,
        }),
      },
      {
        path: "alarm-rules",
        lazy: async () => ({
          Component: (await import("./pages/alarm-rules")).default,
        }),
      },
      {
        path: "micros/live-map",
        lazy: async () => ({
          Component: (await import("./pages/micros/live-map")).default,
        }),
      },
      {
        path: "micros/routes",
        lazy: async () => ({
          Component: (await import("./pages/micros/routes")).default,
        }),
      },
      {
        path: "micros/geofences",
        lazy: async () => ({
          Component: (await import("./pages/micros/geofences")).default,
        }),
      },
      {
        path: "micros/fares",
        lazy: async () => ({
          Component: (await import("./pages/micros/fares")).default,
        }),
      },
      {
        path: "micros/assignments",
        lazy: async () => ({
          Component: (await import("./pages/micros/assignments")).default,
        }),
      },
      {
        path: "micros/laps",
        lazy: async () => ({
          Component: (await import("./pages/micros/laps")).default,
        }),
      },
      {
        path: "micros/fines",
        lazy: async () => ({
          Component: (await import("./pages/micros/fines")).default,
        }),
      },
    ],
  },
  // Error routes
  { path: "/500", Component: GeneralError },
  { path: "/404", Component: NotFoundError },
  { path: "/503", Component: MaintenanceError },

  // Fallback 404 route
  { path: "*", Component: NotFoundError },
]);

// Lazy load AppShell
function AppShell() {
  const Component = React.lazy(() => import("./components/app-shell"));
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <Component />
    </React.Suspense>
  );
}

export default router;
