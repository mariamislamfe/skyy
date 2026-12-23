"use client";
import { useSeason } from "./SeasonProvider";

export function AnnouncementBar() {
  const { season } = useSeason();
  const en = season.announcement.en;
  const ar = season.announcement.ar;
  const showEn = season.lang !== "ar" && en;
  const showAr = season.lang !== "en" && ar;
  if (!showEn && !showAr) return null;
  return (
    <div className="bar" role="region" aria-label="Announcement">
      {showEn && <span>{en}</span>}
      {showEn && showAr && <span className="bar__dot" aria-hidden="true" />}
      {showAr && (
        <span className="ar" lang="ar">
          {ar}
        </span>
      )}
    </div>
  );
}
