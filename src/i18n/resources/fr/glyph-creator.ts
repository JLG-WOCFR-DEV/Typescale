export const glyphCreatorFr = {
    title: 'Nouveau glyphe « {{char}} »',
    space: 'espace',
    spaceNote: 'L’espace sépare les mots par sa chasse. Réglez sa largeur dans chaque master.',
    titleEmpty: 'Nouveau glyphe',
    intro: 'Le glyphe naît dans les deux masters à la fois, avec les mêmes points dans le même ordre : il interpole dès sa création.',
    char: {
        label: 'Caractère',
        empty: 'Tapez le caractère à dessiner.',
        taken: '« {{char}} » est déjà dessiné : choisissez-le dans la liste pour le modifier.',
    },
    start: {
        accent: 'Composer avec {{char}}',
        accentNote:
            'Un contour d’accent indépendant s’ajoute à chaque master. Ajustez sa forme et sa position dans l’éditeur.',
        label: 'Point de départ',
        reference: 'Tracé de {{face}}',
        referenceNote:
            'Le contour de la fonte du cours, point par point : une base à retoucher, pas un dessin à signer.',
        derive: 'Dériver d’un glyphe',
        deriveNote:
            'Une fonte se dessine par familles de formes : h, m et u viennent du n ; b, d, p et q d’une ronde et d’un fût.',
        stem: 'Un fût',
        stemNote:
            'Un rectangle de la largeur du fût. Ajoutez ensuite les autres contours dans l’éditeur.',
        round: 'Une ronde',
        roundNote: 'Un o construit : un contour et sa contre-forme, de sens opposés.',
    },
    derive: {
        from: 'Glyphe source',
        transform: 'Transformation',
        none: 'Tel quel',
        mirror: 'Miroir ↔',
        flip: 'Renversé ↕',
        rotate: 'Demi-tour',
    },
    bold: {
        label: 'Master Bold',
        inherit: 'Dérivé du Bold de « {{char}} »',
        inheritNote: 'Le Bold déjà dessiné pour « {{char}} » reçoit la même transformation.',
        auto: 'Graissé automatiquement',
        autoNote:
            'Chaque bord s’écarte de {{units}} unités sans qu’aucun point soit ajouté, puis le dessin retrouve sa hauteur. C’est un point de départ : un vrai Bold se corrige à la main (contre-formes, jonctions, approches).',
        copy: 'Copie du Regular',
        copyNote:
            'Les deux masters sont identiques : le glyphe ne bougera pas le long de l’axe tant que le Bold n’est pas redessiné.',
    },
    preview: {
        label: 'Aperçu des deux masters',
        regular: 'Regular 400',
        bold: 'Bold 700',
        thumb: '{{master}} · chasse {{advance}} · {{points}} points',
    },
    create: 'Créer « {{char}} » dans les deux masters',
    cancel: 'Annuler',
    masters: {
        label: 'Master à dessiner',
        regular: 'Regular',
        bold: 'Bold',
    },
    repair: {
        missing:
            '« {{char}} » n’existe pas en {{target}} : il reste figé à une seule graisse le long de l’axe.',
        incompatible:
            'Le Regular et le Bold de « {{char}} » n’ont plus la même structure : le glyphe reste figé le long de l’axe.',
        auto: 'Générer le {{target}} depuis le {{source}}',
        copy: 'Copier le {{source}} dans le {{target}}',
        replaces: 'Le {{target}} actuel sera remplacé ; Annuler le restaure.',
    },
} as const;
