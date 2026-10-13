import { editorialPassages, type EditorialOptions } from '../data/editorial-workshop';
import { useEditorialCopy } from '../lib/use-editorial-workshop';

export function EditorialText({ text, options }: { text: string; options: EditorialOptions }) {
    const { copy } = useEditorialCopy();
    const paragraphs = editorialPassages(text);
    const breakAt = Math.ceil(paragraphs.length / 2);
    return (
        <>
            <h2>{copy.labels.chapter}</h2>
            {paragraphs.map(({ id, text: paragraph }, index) => (
                <div key={id}>
                    {index === breakAt && (
                        <h3 style={{ breakBefore: options.chapterBreak ? 'column' : 'auto' }}>
                            {copy.labels.section}
                        </h3>
                    )}
                    <p lang={options.textLanguage}>{paragraph}</p>
                </div>
            ))}
        </>
    );
}
