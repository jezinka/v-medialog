import { NextRequest, NextResponse } from "next/server";
import { sqlite } from "@/db";
import { linkAuthor, updateAuthorRole } from "@/db/link-author";
import { isSpotifyUrl, isYoutubeUrl } from "@/lib/podcast-links";
import { parseTagsInput, setMediaTags, getMediaTags } from "@/lib/tags";
import { badRequest, notFound, parseRouteId, serverError } from "@/lib/api-helpers";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = await parseRouteId(params);
    const item = sqlite.prepare(
      `SELECT m.*, u.name as universe_name FROM media m LEFT JOIN universes u ON u.id = m.universe_id WHERE m.id=?`
    ).get(id);
    if (!item) return notFound();

    const seasons = sqlite.prepare(
      `SELECT s.*, (SELECT COUNT(*) FROM sessions se WHERE se.season_id = s.id) as session_count
       FROM seasons s WHERE s.media_id=? ORDER BY s.season_number, s.id`
    ).all(id);

    return NextResponse.json({ ...item as object, seasons, tagList: getMediaTags(id) });
  } catch (error) {
    console.error(error);
    return serverError("Failed to fetch media");
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const numId = await parseRouteId(params);
    const body = await request.json();
    const {
      title, original_title, author, media_type, universe_id,
      cover_url, tmdb_id, ol_key, description, genres, vote_average,
      runtime, release_year, external_synced_at,
      tags: tagsInput, notes, discontinued, youtube_url, spotify_url,
    } = body;
    if (youtube_url != null && !isYoutubeUrl(youtube_url)) return badRequest("youtube_url must be a https youtube.com link");
    if (spotify_url != null && !isSpotifyUrl(spotify_url)) return badRequest("spotify_url must be a https open.spotify.com link");

    // Build dynamic SET clause — only update fields explicitly provided in body
    const fields: string[] = ["updated_at=datetime('now')"];
    const values: unknown[] = [];

    const optionals: [string, unknown][] = [
      ["title", title],
      ["original_title", original_title],
      ["author", author],
      ["media_type", media_type],
      ["universe_id", universe_id],
      ["cover_url", cover_url],
      ["tmdb_id", tmdb_id],
      ["ol_key", ol_key],
      ["youtube_url", youtube_url],
      ["spotify_url", spotify_url],
      ["description", description],
      ["genres", genres],
      ["vote_average", vote_average],
      ["runtime", runtime],
      ["release_year", release_year],
      ["external_synced_at", external_synced_at],
      ["tags", tagsInput],
      ["notes", notes],
    ];

    for (const [col, val] of optionals) {
      if (val !== undefined) {
        fields.push(`${col}=?`);
        values.push(val ?? null);
      }
    }

    if (discontinued !== undefined) {
      fields.push("discontinued=?");
      values.push(discontinued ? 1 : 0);
    }

    if (fields.length === 1) {
      // Only updated_at — nothing to update
      const current = sqlite.prepare(`SELECT * FROM media WHERE id=?`).get(numId);
      return NextResponse.json({ ...current as object, tagList: getMediaTags(numId) });
    }

    const before = sqlite.prepare(`SELECT author, media_type FROM media WHERE id=?`).get(numId) as { author: string | null; media_type: string } | undefined;
    values.push(numId);
    sqlite.prepare(`UPDATE media SET ${fields.join(", ")} WHERE id=?`).run(...values);

    if (tagsInput !== undefined) setMediaTags(numId, parseTagsInput(tagsInput));
    if (before && media_type !== undefined && media_type !== before.media_type) updateAuthorRole(sqlite, numId, before);
    if (author !== undefined) linkAuthor(sqlite, numId);

    const updated = sqlite.prepare(`SELECT * FROM media WHERE id=?`).get(numId);
    return NextResponse.json({ ...updated as object, tagList: getMediaTags(numId) });
  } catch (error) {
    console.error(error);
    return serverError("Failed to update media");
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const numId = await parseRouteId(params);

    sqlite.prepare(`DELETE FROM media WHERE id=?`).run(numId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return serverError("Failed to delete media");
  }
}
