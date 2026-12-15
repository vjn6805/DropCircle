import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import App from "../App";
import { AppShell } from "./AppShell";
import { AppEntryPage, CircleRoomPage, CreateCirclePage, JoinCirclePage } from "../features/rooms/CircleScreens";
import { AuthPage, AccountPage } from "./accountPages";
import { PricingPage, PrivacyPage, TermsPage } from "./publicPages";

export const router = createBrowserRouter([
  { path: "/", element: <App /> },
  {
    element: <AppShell />,
    children: [
      { path: "/app", element: <AppEntryPage /> },
      { path: "/app/create", element: <CreateCirclePage /> },
      { path: "/join/:code", element: <JoinCirclePage /> },
      { path: "/c/:code", element: <CircleRoomPage /> },
      { path: "/pricing", element: <PricingPage /> },
      { path: "/auth", element: <AuthPage /> },
      { path: "/account", element: <AccountPage /> },
      { path: "/legal/privacy", element: <PrivacyPage /> },
      { path: "/legal/terms", element: <TermsPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
  { element: <Outlet /> },
]);
