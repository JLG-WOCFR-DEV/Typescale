// Only metadata is downloaded. Font files are requested by the learner at runtime.
import { writeFile } from 'node:fs/promises';

const response = await fetch('https://fonts.google.com/metadata/fonts');
if (!response.ok) throw new Error('Google Fonts metadata unavailable');
const { familyMetadataList } = await response.json();
const signatures = [];
const items = familyMetadataList
    .filter(font => font.isOpenSource)
    .map(font => {
        const signature = JSON.stringify([
            Object.keys(font.fonts).join(','),
            font.axes.map(axis => [axis.tag, axis.min, axis.max, axis.defaultValue]),
            font.subsets.filter(subset => subset !== 'menu').join(','),
        ]);
        let index = signatures.indexOf(signature);
        if (index < 0) index = signatures.push(signature) - 1;
        return [font.family, index];
    });
const data = { signatures: signatures.map(value => JSON.parse(value)), items };
await writeFile(
    new URL('../src/specimen-google/catalogue.json', import.meta.url),
    JSON.stringify(data) + '\n'
);
