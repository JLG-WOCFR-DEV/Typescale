import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LocaleShape } from '../i18n/catalog-shape';
import type { printmakingFr } from '../i18n/resources/fr/printmaking';
import { printOptions, validPrintSetting } from '../data/printmaking';
import {
    MAX_TEXT_SETTING_LENGTH,
    setProjectSetting,
    type ProjectSetting,
} from './project-workspace';
import { useTdDraft } from './td-draft';

export type PrintmakingCopy = LocaleShape<typeof printmakingFr>;
export function usePrintmaking(faceId: string) {
    const { t, i18n } = useTranslation('rooms');
    const copy = t($ => $.printmaking, { returnObjects: true }) as PrintmakingCopy;
    const draft = useTdDraft(faceId);
    const settings = draft.projectBackup.settings;
    const [error, setError] = useState<string | null>(null);
    const observation = settings['printmaking.observation'];
    function update(key: string, value: ProjectSetting) {
        const valid =
            validPrintSetting(key, value) &&
            (key !== 'observation' ||
                (typeof value === 'string' && value.length <= MAX_TEXT_SETTING_LENGTH));
        const accepted =
            valid &&
            draft.unavailableReason === null &&
            setProjectSetting(faceId, `printmaking.${key}`, value);
        setError(accepted ? null : draft.projectId);
        return accepted;
    }
    return {
        copy,
        t,
        i18n,
        draft,
        settings,
        update,
        error: error === draft.projectId,
        options: printOptions(settings, copy.defaultReprint),
        observation: typeof observation === 'string' ? observation : '',
    };
}
