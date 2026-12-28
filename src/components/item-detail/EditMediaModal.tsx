"use client";
import { useState } from "react";
import Modal from "../Modal";
import CoverUrlField from "../CoverUrlField";
import { toast } from "../Toast";
import LcFill from "../add-media/LcFill";
import { BOOK_TYPES, SCREEN_TYPES, MEDIA_TYPE_LABELS } from "@/lib/utils";
import { isSpotifyUrl, isYoutubeUrl } from "@/lib/podcast-links";
import type { MediaData } from "./types";

export default function EditMediaModal({ media, onClose, onSaved }: {
  media: MediaData;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [mediaEditForm, setMediaEditForm] = useState({
    title: media.title,
    original_title: media.original_title ?? "",
    author: media.author ?? "",
    description: media.description ?? "",
    tags: media.tags ?? "",
    cover_url: media.cover_url ?? "",
    discontinued: !!(media.discontinued),
    tmdb_id: media.tmdb_id != null ? String(media.tmdb_id) : "",
    ol_key: media.ol_key ?? "",
    youtube_url: media.youtube_url ?? "",
    spotify_url: media.spotify_url ?? "",
    media_type: media.media_type,
  });
  const [mediaEditSaving, setMediaEditSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleSave = async () => {
    const youtube_url = mediaEditForm.youtube_url.trim() || null;
    if (youtube_url && !isYoutubeUrl(youtube_url)) {
      toast("Link do kanału musi zaczynać się od https://www.youtube.com/", "error");
      return;
    }
    const spotify_url = mediaEditForm.spotify_url.trim() || null;
    if (spotify_url && !isSpotifyUrl(spotify_url)) {
      toast("Link do Spotify musi zaczynać się od https://open.spotify.com/", "error");
      return;
    }
    setMediaEditSaving(true);
    try {
      const res = await fetch(`/api/media/${media.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: mediaEditForm.title,
          original_title: mediaEditForm.original_title || null,
          author: mediaEditForm.author || null,
          media_type: mediaEditForm.media_type,
          cover_url: mediaEditForm.cover_url || null,
          description: mediaEditForm.description || null,
          tags: mediaEditForm.tags || null,
          discontinued: mediaEditForm.discontinued,
          tmdb_id: mediaEditForm.tmdb_id ? parseInt(mediaEditForm.tmdb_id) : null,
          ol_key: mediaEditForm.ol_key || null,
          youtube_url,
          spotify_url,
        }),
      });
      if (!res.ok) throw new Error();
      toast("Zapisano medium ✓", "success");
      onClose();
      await onSaved();
    } catch {
      toast("Błąd zapisu", "error");
    } finally {
      setMediaEditSaving(false);
    }
  };

  return (
    <Modal onClose={onClose} label="Edytuj medium" className="rounded-xl shadow-xl p-5 max-w-md w-full space-y-3 max-h-[90vh] overflow-y-auto">
        <h3 className="text-sm font-semibold text-gray-900">Edytuj medium</h3>
        {/* lubimyczytac.pl quick-fill */}
        {BOOK_TYPES.includes(media.media_type) && (
          <div className="pb-1 border-b border-gray-100">
            <LcFill
              placeholder="Uzupełnij z lubimyczytac.pl (link lub tytuł)…"
              buttonLabel="📚 Pobierz"
              onData={(data) => setMediaEditForm((f) => ({
                ...f,
                title: data.title || f.title,
                original_title: data.original_title || f.original_title,
                author: data.author || f.author,
                cover_url: data.cover_url || f.cover_url,
                description: data.description || f.description,
              }))}
            />
          </div>
        )}
        <div>
          <label className="label">Tytuł *</label>
          <input
            type="text"
            value={mediaEditForm.title}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, title: e.target.value }))}
            className="input w-full px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="label">Tytuł oryginalny</label>
          <input
            type="text"
            value={mediaEditForm.original_title}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, original_title: e.target.value }))}
            className="input w-full px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="label">Autor</label>
          <input
            type="text"
            value={mediaEditForm.author}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, author: e.target.value }))}
            className="input w-full px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="label">Tagi (oddzielone przecinkami)</label>
          <input
            type="text"
            value={mediaEditForm.tags}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, tags: e.target.value }))}
            placeholder="np. fantasy, klasyka"
            className="input w-full px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="label">Opis</label>
          <textarea
            value={mediaEditForm.description}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
            className="input w-full px-3 py-1.5 text-sm resize-none"
          />
        </div>
        <div>
          <label className="label">URL okładki</label>
          <CoverUrlField
            value={mediaEditForm.cover_url}
            onChange={(cover_url) => setMediaEditForm((f) => ({ ...f, cover_url }))}
            placeholder="https://... lub wgraj plik →"
            uploading={uploadingCover}
            onUploadingChange={setUploadingCover}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={mediaEditForm.discontinued}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, discontinued: e.target.checked }))}
            className="w-4 h-4"
          />
          Porzucone
        </label>
        <div>
          <label className="label">Typ</label>
          <select
            value={mediaEditForm.media_type}
            onChange={(e) => setMediaEditForm((f) => ({ ...f, media_type: e.target.value }))}
            className="input w-full px-3 py-1.5 text-sm"
          >
            {Object.entries(MEDIA_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        {SCREEN_TYPES.includes(media.media_type) && (
          <div>
            <label className="label">
              TMDB ID <span className="text-gray-400 font-normal">(opcjonalnie)</span>
            </label>
            <input
              type="number"
              value={mediaEditForm.tmdb_id}
              onChange={(e) => setMediaEditForm((f) => ({ ...f, tmdb_id: e.target.value }))}
              placeholder="np. 1399"
              className="input w-full px-3 py-1.5 text-sm"
            />
          </div>
        )}
        {(media.media_type === "podcast" || media.youtube_url) && (
          <div>
            <label className="label" htmlFor="youtube-url">
              Kanał na YouTube <span className="text-gray-400 font-normal">(opcjonalnie)</span>
            </label>
            <input
              id="youtube-url"
              type="url"
              value={mediaEditForm.youtube_url}
              onChange={(e) => setMediaEditForm((f) => ({ ...f, youtube_url: e.target.value }))}
              placeholder="https://www.youtube.com/@kanal"
              className="input w-full px-3 py-1.5 text-sm"
            />
          </div>
        )}
        {(media.media_type === "podcast" || media.spotify_url) && (
          <div>
            <label className="label" htmlFor="spotify-url">
              Podcast na Spotify <span className="text-gray-400 font-normal">(opcjonalnie)</span>
            </label>
            <input
              id="spotify-url"
              type="url"
              value={mediaEditForm.spotify_url}
              onChange={(e) => setMediaEditForm((f) => ({ ...f, spotify_url: e.target.value }))}
              placeholder="https://open.spotify.com/show/…"
              className="input w-full px-3 py-1.5 text-sm"
            />
          </div>
        )}
        <div className="flex gap-2 pt-1">
          <button
            onClick={handleSave}
            disabled={mediaEditSaving || uploadingCover}
            className="btn-primary flex-1 py-2 text-sm"
          >
            {mediaEditSaving ? "Zapisuję..." : uploadingCover ? "Wgrywanie…" : "Zapisz"}
          </button>
          <button
            onClick={onClose}
            className="btn-secondary px-3 py-2 text-sm"
          >
            Anuluj
          </button>
        </div>
    </Modal>
  );
}
