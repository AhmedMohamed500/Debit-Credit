"use client";
import { useId, useRef, useState } from "react";
import {
  safeDisplayName,
  shareCaption,
  shareLandingUrl,
  sharePercent,
  type AchievementCard,
  type ShareLocale,
} from "@/lib/student/achievement-share";
import "@/app/achievement-share.css";

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = path;
  });
}
async function renderCard(
  card: AchievementCard,
  locale: ShareLocale,
  name: string,
  story: boolean,
) {
  const canvas = document.createElement("canvas");
  const w = (canvas.width = story ? 1080 : 1200);
  const h = (canvas.height = story ? 1920 : 1200);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  await document.fonts.ready;
  await document.fonts.load("700 60px AchievementCairo").catch(() => []);
  const bg = await loadImage("/build-world/desert.webp");
  const scale = Math.max(w / bg.width, h / bg.height);
  ctx.drawImage(
    bg,
    (w - bg.width * scale) / 2,
    (h - bg.height * scale) / 2,
    bg.width * scale,
    bg.height * scale,
  );
  const percent = sharePercent(card);
  if (
    (card.sprite || card.stageFrame !== undefined) &&
    percent !== null &&
    percent > 0
  ) {
    const staged = card.stageFrame !== undefined;
    const atlas = await loadImage(
      staged
        ? "/build-world/construction-stages.png"
        : "/build-world/buildings.webp",
    );
    const sw = atlas.width / 4,
      sh = atlas.height / (staged ? 4 : 2);
    const dw = w * 0.85,
      dh = (dw * sh) / sw;
    const y = h * 0.23,
      x = (w - dw) / 2;
    const col = staged ? card.stageFrame! % 4 : card.sprite!.col;
    const row = staged ? Math.floor(card.stageFrame! / 4) : card.sprite!.row;
    ctx.drawImage(atlas, col * sw, row * sh, sw, sh, x, y, dw, dh);
  }
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#071b2cf7");
  gradient.addColorStop(0.27, "#071b2c13");
  gradient.addColorStop(0.5, "#071b2c30");
  gradient.addColorStop(0.66, "#071b2cf5");
  gradient.addColorStop(1, "#071b2c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#f5c55c";
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, w - 48, h - 48);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const line = (text: string, y: number, size: number, color = "#fff") => {
    ctx.direction = /[\u0600-\u06ff]/.test(text) ? "rtl" : "ltr";
    ctx.font = `700 ${size}px AchievementCairo, Arial, sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, y, w - 92);
  };
  line("Debit & Credit", h * 0.065, 70, "#f5c55c");
  line("by Money Coder", h * 0.105, 34);
  line(
    locale === "ar" ? "كل مهمة تبني مستقبلي" : "Every mission builds my future",
    h * 0.61,
    54,
    "#f5c55c",
  );
  line(card.title[locale], h * 0.69, 46);
  if (percent !== null) {
    line(
      `${card.earned}/${card.total} · ${percent}%`,
      h * 0.756,
      48,
      "#f5c55c",
    );
    ctx.fillStyle = "#34516b";
    ctx.fillRect(w * 0.15, h * 0.795, w * 0.7, 18);
    ctx.fillStyle = "#f5c55c";
    ctx.fillRect(w * 0.15, h * 0.795, (w * 0.7 * percent) / 100, 18);
  } else if (card.detail) line(card.detail[locale], h * 0.765, 32);
  if (name) line(name, h * 0.844, 34);
  line(
    card.authority === "local-practice"
      ? locale === "ar"
        ? "تدريب محلي · غير معتمد"
        : "Local practice · not a credential"
      : locale === "ar"
        ? "إنجاز تدريبي · ليس خبرة عمل أو اعتمادًا"
        : "Training achievement · not employment or certification",
    h * 0.895,
    24,
  );
  line(
    locale === "ar"
      ? "ابدأ رحلتك • Debit & Credit"
      : "Start your journey • Debit & Credit",
    h * 0.949,
    34,
    "#f5c55c",
  );
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("EXPORT_FAILED"))),
      "image/png",
    ),
  );
}
export function AchievementShare({
  achievement,
  locale,
}: {
  achievement: AchievementCard;
  locale: ShareLocale;
}) {
  const [language, setLanguage] = useState(locale),
    [name, setName] = useState(""),
    [showName, setShowName] = useState(false),
    [story, setStory] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const ar = language === "ar",
    say = (a: string, en: string) => (ar ? a : en);
  const percent = sharePercent(achievement);
  const display = showName ? safeDisplayName(name) : "";
  async function download(share: boolean) {
    if (busy) return;
    setBusy(true);
    setStatus("");
    try {
      const blob = await renderCard(achievement, language, display, story);
      const file = new File([blob], "debit-credit-achievement.png", {
        type: "image/png",
      });
      if (
        share &&
        typeof navigator.share === "function" &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: "Debit & Credit by Money Coder",
          text: shareCaption(achievement, language),
        });
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
      setStatus(
        share
          ? say(
              "تم تجهيز الصورة. ارفعها على المنصة التي تختارها وأضف الرابط.",
              "Image prepared. Upload it to your chosen platform and attach the link.",
            )
          : say("تم تجهيز الصورة للتحميل.", "Image prepared for download."),
      );
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setStatus(
          say(
            "لم يتم إعداد الصورة. حاول مجددًا.",
            "Could not prepare the image. Retry.",
          ),
        );
    } finally {
      setBusy(false);
    }
  }
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(say("تم النسخ.", "Copied."));
    } catch {
      setStatus(
        say("انسخ النص من الحقل أدناه.", "Copy manually from the field below."),
      );
    }
  }
  return (
    <>
      <button
        type="button"
        className="dc-share-trigger"
        onClick={() => {
          setStatus("");
          setShowName(false);
          setName("");
          dialog.current?.showModal();
        }}
      >
        {locale === "ar" ? "شارك إنجازك" : "Share achievement"}
      </button>
      <dialog
        ref={dialog}
        className="dc-share-dialog"
        aria-labelledby={heading}
        dir={ar ? "rtl" : "ltr"}
      >
        <header>
          <h2 id={heading}>{say("شارك إنجازك", "Share your achievement")}</h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={say("إغلاق", "Close")}
          >
            ×
          </button>
        </header>
        <div className="dc-share-options">
          <button
            type="button"
            aria-pressed={ar}
            onClick={() => setLanguage("ar")}
          >
            العربية
          </button>
          <button
            type="button"
            aria-pressed={!ar}
            onClick={() => setLanguage("en")}
          >
            English
          </button>
          <button
            type="button"
            aria-pressed={!story}
            onClick={() => setStory(false)}
          >
            {say("مربع", "Square")}
          </button>
          <button
            type="button"
            aria-pressed={story}
            onClick={() => setStory(true)}
          >
            {say("ستوري", "Story")}
          </button>
        </div>
        <div className="dc-share-art" data-story={story}>
          <strong>
            Debit &amp; Credit <small>by Money Coder</small>
          </strong>
          {(achievement.sprite || achievement.stageFrame !== undefined) &&
            percent !== null &&
            percent > 0 && (
              <span
                className="dc-share-building"
                style={
                  achievement.stageFrame !== undefined
                    ? {
                        backgroundImage:
                          "url(/build-world/construction-stages.png)",
                        backgroundSize: "400% 400%",
                        backgroundPosition: `${((achievement.stageFrame % 4) * 100) / 3}% ${(Math.floor(achievement.stageFrame / 4) * 100) / 3}%`,
                      }
                    : {
                        backgroundPosition: `${(achievement.sprite!.col * 100) / 3}% ${achievement.sprite!.row * 100}%`,
                      }
                }
                aria-hidden
              />
            )}
          <div>
            <h3>
              {say("كل مهمة تبني مستقبلي", "Every mission builds my future")}
            </h3>
            <p>{achievement.title[language]}</p>
            {percent !== null && (
              <>
                <bdi>
                  {achievement.earned}/{achievement.total} · {percent}%
                </bdi>
                <progress value={percent} max={100} />
              </>
            )}
            {achievement.detail && <p>{achievement.detail[language]}</p>}
            {display && <p>{display}</p>}
            <small>
              {achievement.authority === "local-practice"
                ? say(
                    "تدريب محلي · غير معتمد",
                    "Local practice · not a credential",
                  )
                : say(
                    "إنجاز تدريبي · ليس خبرة عمل أو اعتمادًا",
                    "Training achievement · not employment or certification",
                  )}
            </small>
          </div>
        </div>
        <label>
          <input
            type="checkbox"
            checked={showName}
            onChange={(e) => setShowName(e.target.checked)}
          />{" "}
          {say("إظهار اسم اختياري على الصورة", "Show an optional display name")}
        </label>
        {showName && (
          <input
            aria-label={say("اسم العرض", "Display name")}
            maxLength={48}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        )}
        <div className="dc-share-actions">
          <button
            type="button"
            disabled={busy}
            onClick={() => void download(false)}
          >
            {say("تحميل الصورة", "Download image")}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void download(true)}
          >
            {say("مشاركة", "Share")}
          </button>
          <button
            type="button"
            onClick={() => void copy(shareLandingUrl(language))}
          >
            {say("نسخ الرابط", "Copy link")}
          </button>
          <button
            type="button"
            onClick={() => void copy(shareCaption(achievement, language))}
          >
            {say("نسخ نص المنشور", "Copy post text")}
          </button>
        </div>
        <label>
          {say("نص المنشور", "Post caption")}
          <textarea
            readOnly
            value={shareCaption(achievement, language)}
            rows={3}
          />
        </label>
        <div className="dc-share-actions">
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareLandingUrl(language))}`}
          >
            LinkedIn
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareLandingUrl(language))}`}
          >
            Facebook
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(shareCaption(achievement, language))}`}
          >
            WhatsApp
          </a>
        </div>
        <small>
          {say(
            "للإنستجرام ولإرفاق الصورة يدويًا: حمّلها ثم أضفها لمنشورك. لا يتم النشر تلقائيًا.",
            "For Instagram or attaching the graphic manually: download it, then add it to your post. Nothing is posted automatically.",
          )}
        </small>
        <p role="status">{status}</p>
      </dialog>
    </>
  );
}
