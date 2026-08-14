import type { Face } from "../data/library";

export function SubstituteBanner({ face }: { face: Face }) {
  if (!face.substitute) return null;
  return (
    <div className="flex items-baseline justify-between gap-6 border-b border-(--color-proof) bg-(--color-proof) px-8 py-2.5 text-(--color-paper)">
      <p className="text-[12px] leading-snug">
        <span className="font-medium tracking-wide uppercase">Substitut</span>
        <span className="mx-2 opacity-50">/</span>
        {face.name} du cours n’est pas chargée. Affichage :{" "}
        {face.cssFamily.split(",")[0].replace(/"/g, "")}. Originale attendue :{" "}
        {face.substitute.of}.
      </p>
      <p className="hidden max-w-sm text-right text-[11px] leading-snug opacity-80 lg:block">
        {face.substitute.note}
      </p>
    </div>
  );
}
