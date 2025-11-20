import { prisma } from "../db/prismaClient.js";

export const userRepo = {
  getTokens: (userId) => prisma.fitbitAccount.findUnique({ where: { userId } }),
  upsertTokens: (userId, t) =>
    prisma.fitbitAccount.upsert({
      where: { userId },
      update: {
        accessToken: t.access_token,
        refreshToken: t.refresh_token,
        tokenType: t.token_type,
        scope: t.scope,
        expiresAt: new Date(Date.now() + (t.expires_in || 0) * 1000),
        fitbitUserId: t.user_id || undefined,
      },
      create: {
        user: { connectOrCreate: { where: { id: userId }, create: { id: userId } } },
        accessToken: t.access_token,
        refreshToken: t.refresh_token,
        tokenType: t.token_type,
        scope: t.scope,
        expiresAt: new Date(Date.now() + (t.expires_in || 0) * 1000),
        fitbitUserId: t.user_id,
      },
    }),
  setNullTokens: (userId) =>
    prisma.fitbitAccount.deleteMany({ where: { userId } }).catch(() => {}),
};