import type { Face, SpecimenMood } from "../data/library";
import { VOX_LABEL } from "../data/library";
import { SAMPLES, WATERFALL } from "../data/samples";
import { SubstituteBanner } from "../components/SubstituteBanner";

const MOOD: Record<
  SpecimenMood,
  { field: string; type: string; second: string; secondType: string }
> = {
  ink: {
    field: "#12110e",
    type: "#e6e3db",
    second: "#c41e3a",
    secondType: "#e6e3db",
  },
  blood: {
    field: "#c41e3a",
    type: "#f4efe6",
    second: "#12110e",
    secondType: "#e6e3db",
  },
  bauhaus: {
    field: "#c41e3a",
    type: "#f7f4ee",
    second: "#12110e",
    secondType: "#f7f4ee",
  },
  imperial: {
    field: "#1a1714",
    type: "#e8dcc8",
    second: "#5c1a1a",
    secondType: "#e8dcc8",
  },
  machine: {
    field: "#2a2a28",
    type: "#d4cfc4",
    second: "#12110e",
    secondType: "#d4cfc4",
  },
};

const VOICE_SAMPLE = SAMPLES.find((sample) => sample.id === "voix")?.text ?? "";

export function SpecimenRoom({ face }: { face: Face }) {
  const mood = MOOD[face.mood];
  const pangrams = SAMPLES.filter((s) => s.kind === "pangram");
  const accents = SAMPLES.filter((s) => s.kind === "accents");
  const body = SAMPLES.find((s) => s.id === "body-fr")!;
  const judgment = SAMPLES.filter((s) => s.kind === "judgment");

  return (
    <div>
      <SubstituteBanner face={face} />

      <section
        className="relative overflow-hidden px-8 pb-8 pt-10"
        style={{ background: mood.field, color: mood.type }}
      >
        <p className="text-[11px] tracking-[0.22em] uppercase opacity-60">
          {VOX_LABEL[face.vox]} · {face.model}
        </p>
        <h1
          className="mt-4 leading-[0.82] tracking-[-0.045em]"
          style={{
            fontFamily: face.cssFamily,
            fontSize: "clamp(4.2rem, 14vw, 11rem)",
          }}
        >
          {face.name}
        </h1>
        <p
          className="mt-6 max-w-2xl text-[clamp(1.4rem,3vw,2.25rem)] leading-[1.15]"
          style={{ fontFamily: face.cssFamily }}
        >
          {judgment[0].text}
        </p>
      </section>

      <section className="grid min-h-[280px] grid-cols-1 md:grid-cols-2">
        <div
          className="flex items-end px-8 py-10"
          style={{ background: mood.second, color: mood.secondType }}
        >
          <p
            className="text-[clamp(2.2rem,5vw,4.2rem)] leading-[0.95] tracking-[-0.03em]"
            style={{ fontFamily: face.cssFamily }}
          >
            {judgment[1]?.text ?? "Ramburgevons"}
          </p>
        </div>
        <div className="flex items-end border-t border-(--color-rule) px-8 py-10 md:border-t-0 md:border-l">
          <p
            className="text-[clamp(2rem,4.5vw,3.6rem)] leading-[1.05]"
            style={{ fontFamily: face.cssFamily }}
          >
            {VOICE_SAMPLE}
          </p>
        </div>
      </section>

      <section className="border-t border-(--color-rule) px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
          Phrases de jugement
        </p>
        <ul className="mt-6 space-y-7">
          {pangrams.map((s) => (
            <li key={s.id}>
              <p className="text-[10px] tracking-[0.14em] text-(--color-ink-soft) uppercase">
                {s.lang} · {s.label}
              </p>
              <p
                className="mt-1 text-[clamp(1.35rem,2.6vw,2rem)] leading-snug"
                style={{ fontFamily: face.cssFamily }}
              >
                {s.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-(--color-rule) px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
          Français · diacritiques
        </p>
        <div className="mt-6 space-y-6">
          {accents.map((s) => (
            <p
              key={s.id}
              className="text-[clamp(1.2rem,2.2vw,1.75rem)] leading-relaxed"
              style={{ fontFamily: face.cssFamily }}
            >
              {s.text}
            </p>
          ))}
        </div>
      </section>

      <section className="border-t border-(--color-rule) px-8 py-10">
        <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
          Cascade
        </p>
        <div className="mt-6">
          {WATERFALL.map((size) => (
            <p
              key={size}
              className="truncate border-b border-(--color-rule) py-1 leading-none"
              style={{ fontFamily: face.cssFamily, fontSize: size }}
            >
              <span className="mr-4 inline-block w-8 font-[family-name:var(--font-ui)] text-[10px] text-(--color-ink-soft) tabular">
                {size}
              </span>
              Hamburgevons
            </p>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 border-t border-(--color-rule) md:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <div className="px-8 py-10">
          <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
            Labeur
          </p>
          <p
            className="mt-4 max-w-[38rem] text-[19px] leading-[1.55]"
            style={{ fontFamily: face.cssFamily }}
          >
            {body.text}
          </p>
        </div>
        <aside className="border-t border-(--color-rule) px-8 py-10 md:border-t-0 md:border-l">
          <p className="text-[11px] tracking-[0.18em] text-(--color-ink-soft) uppercase">
            Note
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-(--color-ink-soft)">
            {face.anecdote}
          </p>
        </aside>
      </section>
    </div>
  );
}
