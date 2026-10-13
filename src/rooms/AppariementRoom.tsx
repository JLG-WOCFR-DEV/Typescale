import type { Face } from '../data/library';
import { PairingWorkshop } from './PairingWorkshop';

export function AppariementRoom({ face }: { face: Face }) {
    return <PairingWorkshop face={face} />;
}
