import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { verifySession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/types";

// ============================================================
// Verify & Get Session (cached per request, dùng cho Server Component)
// ============================================================
export const getSession = cache(async () => {
  const session = await verifySession();

  if (!session) {
    redirect("/login");
  }

  return session;
});

// ============================================================
// Get Current User from DB (cached per request, không trả password)
// ============================================================
export const getCurrentUser = cache(async () => {
  const session = await getSession();

  try {
    const user = await prisma.users.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        hovaten: true,
        sdt: true,
        email: true,
        khoahoacphong: true,
        username: true,
        quyen: true,
        active: true,
      },
    });

    if (user && user.active) {
      return { ...user, role: user.quyen as UserRole };
    }
  } catch (error) {
    console.error("Failed to fetch user from DB:", error);
  }

  return null;
});

// ============================================================
// Verify Auth cho Server Actions & API Routes (không redirect)
// ============================================================
export async function requireVerifiedUser(): Promise<{
  id: string;
  role: UserRole;
} | null> {
  const session = await verifySession();
  if (!session) return null;

  try {
    const user = await prisma.users.findUnique({
      where: { id: session.userId },
      select: { id: true, quyen: true, active: true },
    });

    if (!user || !user.active) return null;
    return { id: user.id, role: user.quyen as UserRole };
  } catch (error) {
    console.error("[requireVerifiedUser] DB error:", error);
    return null;
  }
}
