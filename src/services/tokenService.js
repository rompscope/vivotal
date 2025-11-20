import { userRepo } from "../repositories/userRepo.js";
import { tokenRequest } from "../lib/fitbitClient.js";

const refreshLocks = new Map(); // userId -> Promise

export async function ensureAccessToken(userId) {
  const t = await userRepo.getTokens(userId);
  if (!t) return null;

  const exp = Math.floor(new Date(t.expiresAt).getTime() / 1000);
  if (exp - Date.now() / 1000 > 60) return t.accessToken;

  if (refreshLocks.has(userId)) {
    await refreshLocks.get(userId);
    const after = await userRepo.getTokens(userId);
    return after?.accessToken || null;
  }

  const p = (async () => {
    try {
      const json = await tokenRequest({
        grant_type: "refresh_token",
        refresh_token: t.refreshToken,
      });
      await userRepo.upsertTokens(userId, json);
    } catch (e) {
      await userRepo.setNullTokens(userId);
      throw e;
    } finally {
      refreshLocks.delete(userId);
    }
  })();
  refreshLocks.set(userId, p);
  await p;
  const after = await userRepo.getTokens(userId);
  return after?.accessToken || null;
}