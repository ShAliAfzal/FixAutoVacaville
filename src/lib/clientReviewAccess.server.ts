import { cookies } from "next/headers";
import { readSession } from "@/lib/auth";
import {
  CLIENT_REVIEW_COOKIE,
  clientReviewAccessKey,
  keysMatch,
} from "@/lib/clientReviewAccess";

export async function hasClientReviewAccess() {
  const expected = clientReviewAccessKey();
  if (expected) {
    const jar = await cookies();
    if (keysMatch(jar.get(CLIENT_REVIEW_COOKIE)?.value || "", expected)) return true;
  }
  const session = await readSession();
  return Boolean(session);
}
