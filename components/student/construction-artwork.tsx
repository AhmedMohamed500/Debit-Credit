import "@/app/construction-artwork.css";
import type { CSSProperties } from "react";
import { buildingArt, buildingStyle } from "@/lib/student/construction-visual";

/**
 * Size the viewport separately from the sprite cell. Constraining both
 * dimensions of the sprite itself distorts the atlas and crops the building.
 * Presentation only: the caller continues to supply accepted progress.
 */
export function ConstructionArtwork({
  number, earned, total, className = "",
}: {
  number: number;
  earned: number;
  total: number;
  className?: string;
}) {
  const art = earned > 0 ? buildingArt(number, earned, total) : null;
  const ratio = art?.rows === 2 ? 8 / 9 : 1;
  return (
    <span className={`dc-construction-art ${className}`}
      data-empty={!art} aria-hidden="true"
      style={{ "--dc-art-ratio": ratio } as CSSProperties}>
      {art ? (
        <span className="dc-construction-frame" style={buildingStyle(number, earned, total)} />
      ) : (
        <span className="dc-construction-empty"><i/><i/><i/><i/></span>
      )}
    </span>
  );
}
