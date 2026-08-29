import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import { useTranslation } from "react-i18next";
import { FACES, type Face, type FaceId, type RoomId } from "./data/library";
import {
  neighborRoom,
  parsePlace,
  placeHash,
  placeTitle,
} from "./data/place";
import { AtelierShell } from "./components/AtelierShell";

type RoomComponent = ComponentType<{ face: Face }>;

function lazyRoom(loader: () => Promise<RoomComponent>) {
  return lazy(async () => ({ default: await loader() }));
}

const AnatomyRoom = lazyRoom(() => import("./rooms/AnatomyRoom").then((m) => m.AnatomyRoom));
const AppariementRoom = lazyRoom(() => import("./rooms/AppariementRoom").then((m) => m.AppariementRoom));
const ClassificationRoom = lazyRoom(() => import("./rooms/ClassificationRoom").then((m) => m.ClassificationRoom));
const DuctusRoom = lazyRoom(() => import("./rooms/DuctusRoom").then((m) => m.DuctusRoom));
const EchelleRoom = lazyRoom(() => import("./rooms/EchelleRoom").then((m) => m.EchelleRoom));
const EspaceRoom = lazyRoom(() => import("./rooms/EspaceRoom").then((m) => m.EspaceRoom));
const FigmaRoom = lazyRoom(() => import("./rooms/FigmaRoom").then((m) => m.FigmaRoom));
const FileRoom = lazyRoom(() => import("./rooms/FileRoom").then((m) => m.FileRoom));
const FonteRoom = lazyRoom(() => import("./rooms/FonteRoom").then((m) => m.FonteRoom));
const MachineRoom = lazyRoom(() => import("./rooms/MachineRoom").then((m) => m.MachineRoom));
const RasterRoom = lazyRoom(() => import("./rooms/RasterRoom").then((m) => m.RasterRoom));
const SpecimenRoom = lazyRoom(() => import("./rooms/SpecimenRoom").then((m) => m.SpecimenRoom));
const ApprocheRoom = lazyRoom(() => import("./rooms/ApprocheRoom").then((m) => m.ApprocheRoom));
const NeuralRoom = lazyRoom(() => import("./rooms/NeuralRoom").then((m) => m.NeuralRoom));
const OptiqueRoom = lazyRoom(() => import("./rooms/OptiqueRoom").then((m) => m.OptiqueRoom));
const CompositionRoom = lazyRoom(() => import("./rooms/CompositionRoom").then((m) => m.CompositionRoom));
const EpreuveRoom = lazyRoom(() => import("./rooms/EpreuveRoom").then((m) => m.EpreuveRoom));
const ItaliqueRoom = lazyRoom(() => import("./rooms/ItaliqueRoom").then((m) => m.ItaliqueRoom));
const VariableFontRoom = lazyRoom(() => import("./rooms/VariableFontRoom").then((m) => m.VariableFontRoom));
const WritingRoom = lazyRoom(() => import("./rooms/WritingRoom").then((m) => m.WritingRoom));

function initialPlace() {
  return (
    parsePlace(window.location.hash) ?? {
      room: "specimen" as RoomId,
      faceId: FACES[0].id,
    }
  );
}

export function App() {
  const { t, i18n } = useTranslation(["common", "course"]);
  const [{ room, faceId }, setPlace] = useState(initialPlace);
  const face = useMemo(
    () => FACES.find((f) => f.id === faceId) ?? FACES[0],
    [faceId],
  );

  useEffect(() => {
    const hash = placeHash(room, face.id);
    if (window.location.hash !== hash) {
      if (!window.location.hash) history.replaceState(null, "", hash);
      else history.pushState(null, "", hash);
    }
    const roomTitle = t(($) => $.rooms[room].title, { ns: "course" });
    document.title = placeTitle(room, roomTitle, t(($) => $.brand.eyebrow));
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description) description.content = t(($) => $.app.description);
    const resolvedLanguage = i18n.resolvedLanguage ?? i18n.language;
    document.documentElement.lang =
      resolvedLanguage.toLowerCase() === "en-xa"
        ? "en-XA"
        : resolvedLanguage.startsWith("en")
          ? "en"
          : "fr";
  }, [face.id, i18n.language, i18n.resolvedLanguage, room, t]);

  useEffect(() => {
    const onHash = () => {
      const next = parsePlace(window.location.hash);
      if (!next) return;
      setPlace((cur) =>
        cur.room === next.room && cur.faceId === next.faceId ? cur : next,
      );
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  const onRoom = useCallback((id: RoomId) => {
    setPlace((p) => ({ ...p, room: id }));
  }, []);
  const onFace = useCallback((id: FaceId) => {
    setPlace((p) => ({ ...p, faceId: id }));
  }, []);
  const onStep = useCallback((delta: number) => {
    setPlace((p) => ({ ...p, room: neighborRoom(p.room, delta) }));
  }, []);

  return (
    <AtelierShell
      room={room}
      onRoom={onRoom}
      face={face}
      onFace={onFace}
      onStep={onStep}
    >
      <Suspense fallback={<p className="p-8 text-sm opacity-60">{t(($) => $.app.loadingRoom)}</p>}>
        <RoomView key={`${room}:${face.id}`} room={room} face={face} />
      </Suspense>
    </AtelierShell>
  );
}

function RoomView({ room, face }: { room: RoomId; face: Face }) {
  switch (room) {
    case "specimen":
      return <SpecimenRoom face={face} />;
    case "ductus":
      return <DuctusRoom face={face} />;
    case "histoire":
      return <WritingRoom face={face} />;
    case "anatomie":
      return <AnatomyRoom face={face} />;
    case "classification":
      return <ClassificationRoom face={face} />;
    case "machine":
      return <MachineRoom face={face} />;
    case "fichier":
      return <FileRoom face={face} />;
    case "raster":
      return <RasterRoom face={face} />;
    case "espace":
      return <EspaceRoom face={face} />;
    case "echelle":
      return <EchelleRoom face={face} />;
    case "appariement":
      return <AppariementRoom face={face} />;
    case "figma":
      return <FigmaRoom face={face} />;
    case "fonte":
      return <FonteRoom face={face} />;
    case "variable":
      return <VariableFontRoom face={face} />;
    case "italique":
      return <ItaliqueRoom face={face} />;
    case "epreuve":
      return <EpreuveRoom face={face} />;
    case "composition":
      return <CompositionRoom face={face} />;
    case "approche":
      return <ApprocheRoom face={face} />;
    case "optique":
      return <OptiqueRoom face={face} />;
    case "neural":
      return <NeuralRoom face={face} />;
  }
}
