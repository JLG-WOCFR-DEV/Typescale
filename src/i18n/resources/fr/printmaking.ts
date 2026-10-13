import { pantoneFr } from './pantone';

export const printmakingFr = {
    pantone: pantoneFr,
    title: 'De la page aux encres',
    label: '25 · Impression',
    intro: 'Comparez un premier tirage et un repiquage. Isolez les encres, puis déplacez leur repérage pour lire ce qui se superpose.',
    sample: 'Lire',
    defaultReprint: 'Édition d’octobre · exemple fictif',
    canvas: 'Épreuve schématique des encres',
    limits: 'Simulation géométrique sur écran RVB, sans profil ICC, engraissement ni absorption du papier. Les couleurs et les trames ne prédisent pas un tirage. Zone schématique : 148 × 110 mm, affichée à échelle réduite.',
    modes: {
        mono: 'Noir et blanc',
        spot: 'Deux tons directs',
        cmyk: 'Quadrichromie CMJN',
        rich: 'Comparer un noir enrichi',
    },
    mode: 'Encres du premier tirage',
    modeNotes: {
        mono: 'Une seule encre noire : les gris sont des teintes de cette encre. Le blanc est ici le papier, pas une encre blanche.',
        spot: 'Deux encres d’exemple, bleue et rouge, sans référence commerciale. Isolez le bleu : la défonce enlève l’encre sous le titre ; la surimpression la conserve.',
        cmyk: 'Cyan, magenta, jaune et noir occupent des séparations distinctes. Ce dessin fictif permet de les lire une à une ; leurs équivalents RVB sont indicatifs.',
        rich: 'Titre fictif C50 M30 J30 N100, comparé au texte en noir seul. Ce mélange sert à voir quatre séparations, pas à prescrire une recette. Petits textes, charge totale, presse et papier se décident avec l’imprimeur. Le noir enrichi n’est pas le noir de repérage.',
    },
    view: 'Séparation affichée',
    all: 'Toutes les encres',
    inks: {
        k: 'Noir',
        blue: 'Ton direct bleu',
        red: 'Ton direct rouge',
        c: 'Cyan',
        m: 'Magenta',
        y: 'Jaune',
        reprint: 'Noir du repiquage',
    },
    overprint: 'Conserver les encres sous le titre (surimpression)',
    knockout:
        'Défonce : le premier tirage réserve le titre dans le fond. Un décalage révèle le papier.',
    overlap: 'Surimpression : le fond reste sous le titre. Les encres se combinent dans l’aperçu.',
    shift: 'Défaut de repérage simulé',
    shiftUnit: 'mm dans le schéma',
    shiftNote:
        'Le fond et le noir du premier tirage restent fixes ; les autres encres et le repiquage se décalent. Le défaut est amplifié pour l’observation. En noir seul, titre et fond partagent la même séparation.',
    pass: 'Passage affiché',
    passes: {
        combined: 'Résultat assemblé',
        base: 'Premier tirage seul',
        reprint: 'Repiquage seul',
    },
    reprintTitle: 'Repiquer une feuille',
    reprintCopy:
        'Le repiquage ajoute une impression sur une feuille déjà imprimée. Ici, un texte noir est ajouté dans une réserve blanche. Il peut compléter un tirage ; ce n’est pas le réglage de surimpression d’un objet.',
    reprintText: 'Texte ajouté au second passage',
    reprintEmpty: 'Aucun texte de repiquage : le second passage est vide.',
    tone: 'Teinte du fond',
    pitch: 'Pas de trame agrandi',
    pitchUnit: 'unités du dessin',
    halftoneTitle: 'Du gris aux points',
    halftoneCopy:
        'À pas constant, la taille des points varie avec la teinte. À 100 %, les points rejoignent les voisins et couvrent la cellule. Cet agrandissement d’une trame AM n’annonce ni linéature de presse ni résolution d’image ; les trames FM fonctionnent autrement.',
    tint: 'Teinte continue à l’écran',
    dots: 'Trame AM agrandie',
    exercise: 'Votre comparaison',
    task: 'Comparez noir seul et deux tons directs. Isolez le fond, passez de surimpression à défonce, puis ajoutez 1 mm de défaut. Affichez les deux passages du repiquage séparément. Notez ce qui change et une limite de cette simulation.',
    observations: 'Mes observations d’impression',
    count: '{{count}} / {{max}} caractères',
    error: 'Cette modification n’a pas pu être conservée. La valeur précédente reste disponible ; respectez les limites ou exportez votre projet.',
    export: 'Exporter JSON',
    exported: 'La comparaison a été préparée pour le téléchargement.',
    exportHint:
        'Réglages, observations, texte éditorial et contrôles déclarés. Ce JSON ne contient aucune séparation imprimable ni PDF/X.',
    editionLink: 'Revenir à Édition avec cette famille',
    processTitle: 'Choisir un procédé',
    processIntro:
        'Le nombre d’encres est une décision différente du procédé. Le même projet peut être discuté avec plusieurs ateliers ; tirage, support et rendu guident le choix.',
    processes: {
        letterpress: {
            title: 'Impression typographique',
            text: 'Une forme en relief porte l’encre et imprime directement le support. Le choix du dessin, des déliés et du papier se vérifie sur épreuve. Le foulage n’est pas une obligation de qualité.',
        },
        offset: {
            title: 'Offset',
            text: 'L’image de la plaque est transférée par un blanchet au support. Les couleurs de quadrichromie et les tons directs demandent leurs séparations. Le réglage du repérage relie ces impressions.',
        },
        digital: {
            title: 'Numérique',
            text: 'Le fichier pilote une sortie, par exemple à toner ou jet d’encre, sans plaque offset. La personnalisation et le repiquage sont des usages possibles ; compatibilité du papier et rendu restent à éprouver.',
        },
        screen: {
            title: 'Sérigraphie',
            text: 'Une raclette fait passer l’encre à travers les zones ouvertes d’un écran. Une couleur et son écran constituent une étape du travail ; opacité, maille et support influencent les détails.',
        },
        riso: {
            title: 'Risographie',
            text: 'Le duplicopieur prépare un master perforé monté sur un tambour, puis fait passer l’encre au travers. Les encres et les passages se préparent séparément. Certaines machines impriment deux couleurs en un passage : deux encres ne signifient pas toujours deux passages.',
        },
    },
    foldTitle: 'De la lecture à l’imposition',
    foldCopy:
        'Exemple de brochure piquée à gauche, feuilles emboîtées et pliées une fois. Une feuille recto verso porte quatre pages. Le tableau indique les paires, pas le sens de retournement de votre imprimante ni la compensation de chasse.',
    sheets: 'Feuilles du cahier',
    sheet: 'Feuille',
    front: 'Recto',
    back: 'Verso',
    foldNote:
        'Les doubles pages de Livre sont dans l’ordre de lecture. Ne livrez pas une imposition sans accord de l’imprimeur ; format, pliage, reliure et retournement fixent la disposition réelle.',
    prepressTitle: 'Avant de livrer à l’imprimeur',
    declared:
        'Ces coches consignent vos vérifications déclarées. L’app ne contrôle pas un PDF et ne délivre pas de bon à tirer.',
    checks: {
        paper: 'Format fini, support, fonds perdus et traits de coupe convenus',
        inks: 'Encres, noirs, profils et charge d’encre vérifiés dans les séparations',
        overprint: 'Surimpressions et défonces inspectées, notamment les objets blancs',
        fonts: 'Polices, droits, incorporation et contenu contrôlés dans le fichier livré',
        fold: 'Ordre des pages, pliage et reliure confirmés avec l’imprimeur',
        proof: 'Épreuve relue et bon à tirer traité avec les personnes concernées',
    },
    checked: '{{count}} / {{total}} contrôles déclarés',
    sourcesTitle: 'Références et limites',
    sourcesCopy:
        'Sources techniques consultées le 2 octobre 2026. Les schémas et les consignes sont propres à cet atelier ; ils ne remplacent pas les spécifications du prestataire.',
} as const;
