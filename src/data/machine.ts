export type MachineSample = {
    id: string;
    label: string;
    text: string;
};

export const MACHINE_SAMPLES: MachineSample[] = [
    { id: 'mm', label: 'millimètre', text: 'millimètre' },
    { id: 'im', label: 'i / m', text: 'im' },
    { id: 'av', label: 'AV', text: 'AV' },
    { id: 'ham', label: 'Hamburgevons', text: 'Hamburgevons' },
];
