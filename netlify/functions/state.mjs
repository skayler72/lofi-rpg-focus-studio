// GET /api/state  -> the logged-in user's saved app data (or null if they have none yet)
// PUT /api/state  -> save it. Body: { data: {...}, baseVersion: number }
//
// Each save says which version it was based on. If another device saved in between,
// the save is refused with 409 and the newer copy, so nothing is silently overwritten.
import { getDatabase } from "@netlify/database";
import { handler, json, readJson, requireUser, HttpError } from "../lib/auth.mjs";

const MAX_STATE_BYTES = 512 * 1024;

const db = getDatabase();

async function currentRow(userId) {
  const rows = await db.sql`
    SELECT data, version, updated_at FROM user_state WHERE user_id = ${userId}
  `;
  return rows[0] || null;
}

function toBody(row) {
  return row
    ? { state: row.data, version: row.version, updatedAt: row.updated_at }
    : { state: null, version: 0, updatedAt: null };
}

export default handler(async (req) => {
  const user = await requireUser(req);

  if (req.method === "GET") {
    return json(200, toBody(await currentRow(user.id)));
  }

  if (req.method === "PUT") {
    const body = await readJson(req, MAX_STATE_BYTES);
    const data = body && body.data;
    const baseVersion = Number.isInteger(body && body.baseVersion) ? body.baseVersion : -1;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new HttpError(400, "Nothing to save.");
    }
    if (baseVersion < 0) throw new HttpError(400, "Missing baseVersion.");
    const dataJson = JSON.stringify(data);

    let saved;
    if (baseVersion === 0) {
      // First save for this account.
      saved = await db.sql`
        INSERT INTO user_state (user_id, data, version)
        VALUES (${user.id}, ${dataJson}::jsonb, 1)
        ON CONFLICT (user_id) DO NOTHING
        RETURNING version, updated_at
      `;
    } else {
      saved = await db.sql`
        UPDATE user_state
        SET data = ${dataJson}::jsonb, version = version + 1, updated_at = now()
        WHERE user_id = ${user.id} AND version = ${baseVersion}
        RETURNING version, updated_at
      `;
    }

    if (saved.length === 0) {
      // Someone (another device) saved first: hand back their copy.
      return json(409, { error: "A newer copy was saved from another device.", ...toBody(await currentRow(user.id)) });
    }
    return json(200, { version: saved[0].version, updatedAt: saved[0].updated_at });
  }

  return json(405, { error: "Method not allowed." });
});

export const config = { path: "/api/state" };
