import AdminPage from "../features/admin/AdminPage";
import LoginPage from "../features/auth/LoginPage";
import RegisterPage from "../features/auth/RegisterPage";
import MyBookingsPage from "../features/bookings/MyBookingsPage";
import EventDetailsPage from "../features/events/EventDetailsPage";
import EventsPage from "../features/events/EventsPage";
import HomePage from "../features/home/HomePage";
import { RequireAdmin, RequireGuest, RequireUser } from "./guards";
import Layout from "./Layout";
import NotFoundPage from "./NotFoundPage";

export const routes = [
  {
    element: <RequireGuest />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
    ],
  },
  {
    element: <Layout />,
    children: [
      {
        element: <RequireGuest />,
        children: [{ path: "/", element: <HomePage /> }],
      },
      {
        element: <RequireUser />,
        children: [
          { path: "/events", element: <EventsPage /> },
          { path: "/events/:id", element: <EventDetailsPage /> },
          { path: "/bookings", element: <MyBookingsPage /> },
          {
            element: <RequireAdmin />,
            children: [{ path: "/admin", element: <AdminPage /> }],
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
];
