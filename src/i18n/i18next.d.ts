import 'i18next';
import { defaultNamespace, resources } from './resources';

declare module 'i18next' {
    interface CustomTypeOptions {
        defaultNS: typeof defaultNamespace;
        fallbackNS: typeof defaultNamespace;
        resources: (typeof resources)['fr'];
        returnNull: false;
        strictKeyChecks: true;
        enableSelector: 'optimize';
    }
}
