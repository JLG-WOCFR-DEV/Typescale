import { fileCapabilitiesFr } from './file-capabilities';
import { readingPreferenceFr } from './reading-preference';
export const commonFr = {
    fileCapabilities: fileCapabilitiesFr,
    readingPreference: readingPreferenceFr,
    workspace: {
        recoveryStorageMemory:
            'La copie originale est conservée. La sauvegarde locale est indisponible ; vos modifications restent en mémoire. Exportez votre projet.',
        recoveryTitle: 'Sauvegarde récupérée',
        recovery:
            'Certains éléments ont été réparés ou écartés. La copie originale complète reste disponible au téléchargement.',
        recoveryMemory:
            'La copie de récupération n’a pas pu être conservée localement. L’original n’a pas été remplacé ; vos modifications restent en mémoire. Téléchargez la copie originale et exportez votre projet.',
        downloadRecovery: 'Télécharger la copie originale',
        invalidMutation:
            'Cette modification dépasse les limites du projet ou contient des données invalides. La valeur précédente est conservée.',
        capacityTitle: 'La limite de projets est atteinte',
        capacity:
            'Les {{max}} projets sont conservés. Cette famille n’a pas encore de projet ; exportez et gérez vos projets existants avant de travailler ici.',
        manage: 'Gérer les projets de {{face}}',
        memoryNotice:
            'Stockage local indisponible ou saturé : vos modifications restent uniquement en mémoire. Faites une sauvegarde complète avant de quitter.',
        loadErrorNotice:
            'Le stockage des projets n’a pas pu s’ouvrir. L’atelier démarre en mémoire seule sans rien écraser ; réessayez ou sauvegardez vos données.',
        retryHydration: 'Réessayer le chargement',
        openBackup: 'Sauvegarder tout l’atelier',
        conflictTitle: 'Modifications concurrentes détectées',
        conflictBody:
            'Un autre onglet a enregistré une version plus récente de « {{name}} ». Votre essai local reste protégé en mémoire.',
        conflictLegacyBody:
            'Un ancien onglet a écrit dans l’ancien stockage pour « {{name}} ». Comparez les deux versions ou conservez une copie.',
        conflictCompare: 'Comparer',
        conflictKeepCopy: 'Conserver une copie',
        conflictReload: 'Recharger',
    },
    resume: {
        action: 'Reprendre ma séance',
        target: '{{number}} {{room}} · {{face}}',
    },
    welcome: {
        region: 'Accueil de l’atelier',
        title: 'Choisir votre point d’entrée',
        continueSpecimen: 'Continuer dans Spécimen',
        discoverTitle: 'Je découvre',
        discoverBody:
            'Premier exemple guidé : 03 Anatomie ({{face}}) pour nommer les parties d’une lettre.',
        resumeTitle: 'Je reprends',
        resumeProject: 'Projet : {{project}}',
        resumeEmpty:
            'Aucune séance enregistrée dans ce navigateur. Vos travaux sont mémorisés ici automatiquement ; vous pouvez aussi rouvrir une sauvegarde (.json).',
        restoreBackup: 'Restaurer une sauvegarde (.json)',
        drawTitle: 'Je dessine',
        drawBody: 'Ouvrir 01 Ductus ({{face}}) pour tracer l’ordre et la direction des traits.',
    },
    app: {
        title: 'Atelier — typographie',
        description:
            'Atelier de cours : anatomie, classification, composition, approche et fabrication d’une fonte.',
        loadingRoom: 'Chargement de la salle…',
        roomErrorTitle: 'Cette salle n’a pas pu être affichée',
        roomErrorMessage:
            'Le reste de l’atelier et votre projet restent disponibles. Réessayez le chargement ou rechargez l’application si le problème persiste.',
        retryRoom: 'Réessayer la salle',
        retryFont: 'Réessayer la police',
        reloadApp: 'Recharger l’application',
        shellErrorTitle: 'L’atelier n’a pas pu s’afficher',
        shellErrorMessage:
            'Les projets déjà enregistrés restent dans ce navigateur. Rechargez l’application pour reprendre.',
    },
    brand: {
        eyebrow: 'Atelier',
        name: 'Typographie',
        mobile: 'Atelier typographie',
    },
    navigation: {
        continueCourse: 'Continuer le cours',
        search: 'Rechercher',
        resources: 'Ressources',
        settings: 'Réglages',
        historyAtlas: 'Atlas historique',
        creationGuide: 'Guide de création',
        fullBackup: 'Sauvegarde complète',
        fontLicenses: 'Licences des polices',
        opensInNewTab: '(nouvel onglet)',

        skipToContent: 'Aller au contenu',
        rooms: 'Salles',
        courseRooms: 'Salles du cours',
        close: 'Fermer',
        roomList: 'Salles du cours',
        keyboardHint: '← → · changer de salle · ? · aide',
    },
    commands: {
        eyebrow: 'Navigation',
        paletteTitle: 'Palette de commandes',
        helpTitle: 'Raccourcis clavier',
        helpIntro:
            'Les raccourcis de navigation et de projet ne s’appliquent pas lorsqu’un contrôle interactif utilise déjà le clavier.',
        searchLabel: 'Rechercher une notion, une salle ou une commande',
        searchPlaceholder: 'Ex. ligature, hauteur d’x, espace insécable…',
        actions: 'Commandes',
        rooms: 'Salles',
        resultCount: 'Salles trouvées : {{count}}',
        noResults: 'Aucune salle trouvée. Essayez une autre notion ou un numéro de salle.',
        openHelp: 'Afficher les raccourcis clavier',
        items: {
            previousRoom: 'Salle précédente',
            nextRoom: 'Salle suivante',
            undoProject: 'Annuler la dernière modification du projet',
            redoProject: 'Rétablir la dernière modification du projet',
            openPalette: 'Ouvrir la palette de commandes',
            openHelp: 'Afficher cette aide',
            openReferenceFonts: 'Polices de référence',
            openBackup: 'Sauvegarde complète de l’atelier',
        },
    },
    confirm: {
        cancel: 'Annuler',
    },
    language: {
        label: 'Langue de l’interface',
        french: 'Français',
        english: 'English',
        changed: 'Interface passée en français',
        failed: 'L’anglais n’a pas pu être chargé ; l’interface reste en français.',
    },
    selectionGroups: {
        charsetCategories: 'Catégories de caractères',
        charsetGlyphs: 'Caractères du groupe',
    },
    referenceFonts: {
        title: 'Polices de référence',
        intro: 'Choisissez une face du cours et un style, puis déposez votre fichier. Il remplace ce style dans les salles et dans l’inspection des contours.',
        target: 'Face à remplacer',
        style: 'Style du fichier',
        drop: 'Déposer une police ici ou choisir un fichier',
        formats: 'OTF, TTF, WOFF ou WOFF2 · un fichier à la fois · 16 Mio maximum',
        oneFile: 'Déposez un seul fichier pour le style sélectionné.',
        loading: 'Lecture de la police…',
        imported: '{{name}} est maintenant utilisée.',
        local: 'Conservée dans ce navigateur.',
        project: 'Disponible dans les polices locales de cet atelier.',
        memory: 'Disponible pour cette session seulement : le stockage local est indisponible.',
        assigned: 'Styles de cette face',
        bundled: 'Fichier fourni avec le cours',
        removed: 'Fichier retiré ; le style par défaut de l’atelier est rétabli.',
        removeStyle: 'Retirer le style {{style}}',
        scope: 'Les fichiers restent sur cet appareil et sont séparés des projets étudiants. Affectez chaque coupe à son style ; importer un autre fichier remplace la coupe sélectionnée. Les polices variables sont utilisées à leurs valeurs par défaut.',
        localSuffix: 'locale',
        banner: 'Référence locale pour {{face}} : {{files}}.',
        partial:
            'Les styles non importés restent ceux du cours. Le nom historique et les commentaires ne certifient pas la provenance du fichier déposé.',
        slots: {
            regular: 'Romain · Regular',
            italic: 'Italique',
            bold: 'Gras',
            boldItalic: 'Gras italique',
        },
        errors: {
            size: 'Ce fichier dépasse la limite de 16 Mio.',
            invalid:
                'Fichier de police illisible ou non pris en charge. Choisissez une fonte OTF, TTF, WOFF ou WOFF2 individuelle.',
            storage: 'Le retrait n’a pas pu être enregistré. Le fichier est conservé ; réessayez.',
            restore:
                'Certaines polices locales n’ont pas pu être chargées. Vous pouvez les réimporter.',
        },
    },
    facePicker: {
        label: 'Face du cours',
        substituteSuffix: 'subst.',
    },
    substitute: {
        label: 'Substitut',
        summary:
            'La police {{face}} du cours n’est pas chargée. Affichage : {{rendered}}. Originale attendue : {{original}}.',
    },
    glyph: {
        accessibleName: 'Glyphe {{char}}',
        metrics: {
            overshoot: 'Dépassement',
            ascender: 'ascendantes',
            capHeight: 'capitales',
            xHeight: 'hauteur d’x',
            baseline: 'ligne de base',
            descender: 'descendantes',
        },
    },
    tdOrder: {
        intro: 'Pour {{face}}, on commence par ces lettres — dans l’ordre. Elles servent de référence au reste du jeu.',
    },
    storage: {
        saved: 'Sauvegardé localement',
        saving: 'Écriture en cours…',
        memory: 'Mémoire seulement — exportez le projet pour le conserver.',
    },
    actions: {
        open: 'Ouvrir',
        download: 'Télécharger',
        remove: 'Retirer',
        clear: 'Vider',
        copy: 'Copier',
        copied: 'Copié',
    },
    accessibility: {
        scrollableCode: 'Extrait de code à défilement horizontal',
    },
} as const;
