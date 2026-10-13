import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    editorialOptions,
    editorialProgress,
    editorialObservations,
    type EditorialRoom,
} from '../data/editorial-workshop';
import type { LocaleShape } from '../i18n/catalog-shape';
import type { editorialWorkshopFr } from '../i18n/resources/fr/editorial-workshop';
import { setProjectSetting, type ProjectSetting } from './project-workspace';
import { useTdDraft } from './td-draft';

export type EditorialCopy = LocaleShape<typeof editorialWorkshopFr>;
export function useEditorialCopy() {
    const { t, i18n } = useTranslation('rooms');
    return { copy: t($ => $.editorialWorkshop, { returnObjects: true }) as EditorialCopy, t, i18n };
}

export function useEditorialWorkshop(faceId: string, room: EditorialRoom) {
    const draft = useTdDraft(faceId);
    const { copy } = useEditorialCopy();
    const settings = draft.projectBackup.settings;
    const options = editorialOptions(settings);
    const storedText = settings['editorial.text'];
    const storedObservation = settings[`editorial.${room}.observation`];
    const text = typeof storedText === 'string' ? storedText : copy.sample;
    const observation = typeof storedObservation === 'string' ? storedObservation : '';
    const [error, setError] = useState(false);
    function update(key: string, value: ProjectSetting) {
        const applied = setProjectSetting(faceId, `editorial.${key}`, value);
        setError(!applied);
        return applied;
    }
    return {
        draft,
        options,
        text,
        observation,
        observations: editorialObservations(settings),
        guide: editorialProgress(settings),
        error,
        update,
    };
}
