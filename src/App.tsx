import { useCallback, useEffect, useMemo, useState } from "react";
import { FACES, type Face, type RoomId } from "./data/library";
import {
  neighborRoom,
  parsePlace,
  placeHash,
  placeTitle,
} from "./data/place";
import { AtelierShell } from "./components/AtelierShell";
import { AnatomyRoom } from "./rooms/AnatomyRoom";
import { AppariementRoom } from "./rooms/AppariementRoom";
import { ClassificationRoom } from "./rooms/ClassificationRoom";
import { DuctusRoom } from "./rooms/DuctusRoom";
import { EchelleRoom } from "./rooms/EchelleRoom";
import { EspaceRoom } from "./rooms/EspaceRoom";
import { FigmaRoom } from "./rooms/FigmaRoom";
import { FileRoom } from "./rooms/FileRoom";
import { FonteRoom } from "./rooms/FonteRoom";
import { MachineRoom } from "./rooms/MachineRoom";
import { RasterRoom } from "./rooms/RasterRoom";
import { SpecimenRoom } from "./rooms/SpecimenRoom";
import { ApprocheRoom } from "./rooms/ApprocheRoom";
import { NeuralRoom } from "./rooms/NeuralRoom";
import { OptiqueRoom } from "./rooms/OptiqueRoom";
import { CompositionRoom } from "./rooms/CompositionRoom";
import { EpreuveRoom } from "./rooms/EpreuveRoom";
import { ItaliqueRoom } from "./rooms/ItaliqueRoom";
import { VariableFontRoom } from "./rooms/VariableFontRoom";
import { WritingRoom } from "./rooms/WritingRoom";

function initialPlace() {
  return (
    parsePlace(window.location.hash) ?? {
      room: "specimen" as RoomId,
      faceId: FACES[0].id,
    }
  );
}

export function App() {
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
    document.title = placeTitle(room);
  }, [room, face.id]);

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
  const onFace = useCallback((id: string) => {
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
      <RoomView room={room} face={face} />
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
