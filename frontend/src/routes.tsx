import type { ComponentType } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Login } from "./features/auth/Login";
import { Homepage } from "./pages/Homepage";
import { AuthGuard } from "./features/auth/components/AuthGuard";
import { LoadingScreen } from "./shared/components/LoadingScreen";
import { sesionLoader } from "./features/auth/loaders/sesion.loader";
import { MainLayout } from "./shared/layouts/MainLayout";
import { Forbidden } from "./pages/Forbidden";
import { RoleGuard } from "./features/auth/components/RoleGuard";

const lazyPage =
  <T extends string>(load: () => Promise<Record<T, ComponentType>>, name: T) =>
  async () => ({ Component: (await load())[name] });

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    element: <AuthGuard />,
    loader: sesionLoader,
    shouldRevalidate: () => false,
    HydrateFallback: LoadingScreen,
    children: [
      {
        element: <MainLayout />,
        children: [
          {
            path: "/",
            element: <Navigate to="/inicio" replace />,
          },
          {
            path: "/inicio",
            element: <Homepage />,
          },
          {
            path: "/forbidden",
            element: <Forbidden />,
          },
          {
            element: <RoleGuard minimumRole="Supervisor" />,
            children: [
              {
                path: "/productos",
                lazy: lazyPage(() => import("./features/products/ProductsPage"), "ProductsPage"),
              },
              {
                path: "/clientes",
                lazy: lazyPage(() => import("./features/clientes/ClientesPage"), "ClientesPage"),
              },
            ],
          },
          {
            element: <RoleGuard minimumRole="Administrador" />,
            children: [
              {
                path: "/usuarios",
                lazy: lazyPage(() => import("./features/users/UsersPage"), "UsersPage"),
              },
            ],
          },
          {
            element: <RoleGuard minimumRole="Dueño" />,
            children: [
              {
                path: "/administradores",
                lazy: lazyPage(() => import("./features/admins/AdminsPage"), "AdminsPage"),
              },
            ],
          },
        ],
      },
    ],
  },
]);
