export const commonFr = {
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
    },
    brand: {
        eyebrow: 'Atelier',
        name: 'Typographie',
        mobile: 'Atelier typographie',
    },
    navigation: {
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
        searchLabel: 'Rechercher une salle ou une commande',
        searchPlaceholder: 'Ex. anatomie, salle suivante…',
        actions: 'Commandes',
        rooms: 'Salles',
        noResults: 'Aucune salle ne correspond à cette recherche.',
        openHelp: 'Afficher les raccourcis clavier',
        items: {
            previousRoom: 'Salle précédente',
            nextRoom: 'Salle suivante',
            undoProject: 'Annuler la dernière modification du projet',
            redoProject: 'Rétablir la dernière modification du projet',
            openPalette: 'Ouvrir la palette de commandes',
            openHelp: 'Afficher cette aide',
            openReferenceFonts: 'Polices de référence',
        },
    },
    language: {
        label: 'Langue de l’interface',
        french: 'Français',
        english: 'English',
        changed: 'Interface passée en français',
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
        memory: 'Disponible pour cette session seulement : le stockage local est indisponible.',
        assigned: 'Styles de cette face',
        bundled: 'Fichier fourni avec le cours',
        removed: 'Fichier retiré ; le style du cours est rétabli.',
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
                'Certaines polices enregistrées n’ont pas pu être restaurées. Vous pouvez les réimporter.',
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
