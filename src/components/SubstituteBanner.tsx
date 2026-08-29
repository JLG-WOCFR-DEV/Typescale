import type { Face } from "../data/library";
import { useTranslation } from "react-i18next";

export function SubstituteBanner({ face }: { face: Face }) {
  const { t } = useTranslation(["common", "course"]);
  if (!face.substitute) return null;
  const note = t(($) => $.faces[face.id].substituteNote, { ns: "course" });
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-(--color-proof) bg-(--color-proof) px-4 py-2.5 text-(--color-paper) sm:px-8">
      <p className="text-[12px] leading-snug">
        <span className="font-medium tracking-wide uppercase">
          {t(($) => $.substitute.label)}
        </span>
        <span className="mx-2 opacity-50">/</span>
        {t(($) => $.substitute.summary, {
          face: t(($) => $.faces[face.id].name, { ns: "course" }),
          rendered: face.cssFamily.split(",")[0].replace(/"/g, ""),
          original: face.substitute.of,
        })}
      </p>
      <p className="hidden max-w-sm text-right text-[11px] leading-snug opacity-80 lg:block">
        {note}
      </p>
    </div>
  );
}
