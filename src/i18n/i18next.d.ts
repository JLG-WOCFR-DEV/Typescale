import 'i18next';
import type { frenchResources } from './packs/fr';
import type { defaultNamespace } from './resources';

declare module 'i18next' {
    interface CustomTypeOptions {
        defaultNS: typeof defaultNamespace;
        fallbackNS: typeof defaultNamespace;
        resources: typeof frenchResources;
        returnNull: false;
        strictKeyChecks: true;
        enableSelector: 'optimize';
    }
}
