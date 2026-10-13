export const productionFr = {
    title: 'Préparer le dossier de production',
    intro: 'Reliez les sources, les épreuves et les contrôles. L’inventaire ci-dessous lit les dessins du projet ; il ne valide ni le binaire final, ni la qualité du dessin.',
    profile: 'Répertoire visé',
    profiles: {
        discovery: 'Découverte · n, o et espace',
        editorial: 'Éditorial FR · répertoire annoncé',
    },
    repertoire: 'Répertoire exact et omissions',
    repertoireNote:
        'Le profil éditorial ajoute au jeu de l’atelier les espaces insécables, des guillemets, des symboles et cinq accents combinants. Ce brief ne couvre pas tous les usages du français. Italique, petites capitales, chiffres alternatifs et autres écritures demandent un travail supplémentaire.',
    combining:
        'Les accents combinants à chasse nulle, les ancres et les composants se travaillent dans l’éditeur spécialisé. Le modèle de dessin de cette app n’enregistre pas encore ces données. Une lettre précomposée ne démontre pas le placement de sa forme NFD.',
    sourcesTitle: 'Ce que les sources du projet permettent de constater',
    coverage:
        '{{style}} : {{present}} / {{required}} caractères avec dessin, ou espace prévu à l’export',
    missing: 'À construire : {{chars}}',
    empty: 'Dessins vides ou chasses invalides : {{chars}}',
    noBold: 'Aucun master Bold enregistré.',
    unpaired: 'Présents dans un seul master : {{chars}}',
    incompatible: 'Séquences de commandes incompatibles : {{chars}}',
    compatible:
        'Les glyphes communs ont la même séquence de commandes. Vérifiez aussi le départ et le sens des contours, les points correspondants et les formes intermédiaires.',
    inspectionLimit:
        'L’export ajoute .notdef et, si nécessaire, l’espace U+0020. Une couverture complète ne prouve ni l’espacement, ni les substitutions, ni l’absence de collisions. Les commandes compatibles ne suffisent pas à valider une interpolation.',
    complete: 'Aucun caractère du répertoire ne manque dans cet inventaire.',
    gatesTitle: 'Conserver une preuve pour chaque contrôle externe',
    gatesIntro:
        'Ces états sont vos déclarations. Indiquez fichier, version, outil, système, résultat et limites. Sans preuve renseignée, le rapport conserve « à vérifier ». Une exception reste une exception.',
    gates: {
        construction: {
            title: 'Construction et espacement',
            action: 'Dans Fontra : inspectez contreformes, extrêmes et chevauchements. Ajustez les approches avant les paires/classes de crénage. Construisez les accents avec composants et ancres ; éprouvez les capitales accentuées.',
        },
        layout: {
            title: 'Substitutions et placement',
            action: 'Sur le binaire : comparez kern et liga activés/désactivés, puis NFC/NFD et les marques superposées pour mark/mkmk. Une feature ne doit être promise que si ses glyphes, ses règles et son effet ont été vérifiés.',
        },
        binary: {
            title: 'Fichiers, styles et métriques',
            action: 'Avec fontTools et le profil FontBakery retenu : examinez noms, versions, liens Regular/Bold/Italic, métriques verticales et rognage. Conservez erreurs, avertissements et décisions, puis vérifiez le rendu dans les applications cibles.',
        },
        delivery: {
            title: 'Installation et livraison',
            action: 'Essayez l’installation sur macOS et Windows ; notez versions et applications. Livrez sources, binaire(s), WOFF2 si prévu, spécimen, CSS, provenance/licence, commandes et rapport. Les droits des références ne se déduisent pas de leur import local.',
        },
    },
    status: 'État déclaré',
    statuses: {
        pending: 'À vérifier',
        observed: 'Vérifié par moi',
        failed: 'Échec observé',
        exception: 'Exception documentée',
    },
    evidence: 'Preuve et limites',
    provenance: 'Origine des dessins et licence choisie',
    provenanceHelp:
        'Distinguez vos dessins, les éléments réutilisés et leurs autorisations. La note du projet ne remplace pas une licence applicable.',
    proofs: 'Textes d’épreuve à reprendre',
    proofNote:
        'Ces chaînes sont des entrées de test ; elles ne sont pas rendues ici avec la fonte du projet. Comparez aussi les versions NFC et NFD dans l’éditeur et dans Épreuve.',
    proofLink: 'Ouvrir Épreuve avec ce projet',
    export: 'Exporter ZIP',
    exportReady:
        'Le ZIP contient le projet JSON, les sources UFO/designspace disponibles, les textes d’épreuve et ce rapport. Aucun fichier de police de référence n’est inclus. Les sources gardent les métriques du fichier de cours courant : vérifiez-les avant compilation.',
    exportLimited:
        'Sans dessins Regular et métriques lisibles, le ZIP contient le projet JSON, les textes et le rapport ; les sources UFO sont omises.',
    exportNext:
        'Ensuite : ouvrez les sources dans Fontra, complétez les données manquantes et compilez localement. Cette page n’exécute ni fontmake ni FontBakery ; aucun TTF/OTF/WOFF2 n’est fabriqué par ce bouton.',
    exported: 'Dossier préparé pour téléchargement.',
    error: 'Le dossier n’a pas pu être préparé. Vos dessins restent dans le projet ; réessayez.',
    references: 'Références de contrôle',
    readme: 'DOSSIER DE PRODUCTION — sources et preuves\n\nLe projet JSON est réimportable dans la salle Fonte. dossier.json décrit la couverture des sources et vos déclarations, pas une validation du binaire. proofs.txt contient les entrées à éprouver.\n\nLes UFO et le designspace, lorsqu’ils sont présents, reprennent les dessins du projet. Ouvrez-les dans Fontra ; ajoutez ancres, composants, kerning, features et métadonnées manquantes. BUILD.txt et make_font.py décrivent la compilation locale de démonstration ; avec deux masters, le script produit une VF. Complétez cette chaîne pour les styles statiques et WOFF2. Aucun outil natif n’a été exécuté dans le navigateur.\n\nConservez versions des outils, commandes, empreintes, rapports fontTools/FontBakery et décisions. Vérifiez les preuves NFC/NFD, l’absence de rognage, les styles, l’installation macOS/Windows et les droits avant diffusion. Les références locales de l’atelier ne sont pas jointes.\n',
} as const;
