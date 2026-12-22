"use client";

import { useAuth } from "@/context/AuthContext";

// Temporary dashboard heading. The stats cards and charts come in the dashboard step.
export function WelcomeHeader({ text }: { text: string }) {
  const { user } = useAuth();
  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
      <p className="mt-1 text-gray-500">{text}</p>
    </div>
  );
}
