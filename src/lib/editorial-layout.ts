import type { CSSProperties } from 'react';
import {
    editorialGeometry,
    MM_TO_PX,
    PT_TO_PX,
    type EditorialOptions,
} from '../data/editorial-workshop';

export function editorialFlowStyle(options: EditorialOptions, family: string): CSSProperties {
    const geometry = editorialGeometry(options);
    return {
        width: geometry.columnWidth * MM_TO_PX,
        height: geometry.bodyHeight * MM_TO_PX,
        columnWidth: geometry.columnWidth * MM_TO_PX,
        columnGap: options.gutter * MM_TO_PX,
        fontFamily: family,
        fontSize: options.body * PT_TO_PX,
        lineHeight: `${options.leading * PT_TO_PX}px`,
        textAlign: options.justify ? 'justify' : 'left',
        widows: options.protection ? 2 : 1,
        orphans: options.protection ? 2 : 1,
    };
}
