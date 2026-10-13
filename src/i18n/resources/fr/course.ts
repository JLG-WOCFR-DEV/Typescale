export const courseFr = {
    rooms: {
        impression: { title: 'Impression', blurb: 'Encres, passages et prépresse.' },
        maquette: { title: 'Maquette', blurb: 'Construire la double page.' },
        livre: { title: 'Livre', blurb: 'Conduire une lecture longue.' },
        edition: { title: 'Édition', blurb: 'Paragraphes et voix du texte.' },
        specimen: { title: 'Spécimen', blurb: 'Juger une face.' },
        ductus: { title: 'Ductus', blurb: 'Ordre et direction des traits.' },
        histoire: { title: 'Écriture', blurb: 'De la pierre au romain.' },
        anatomie: { title: 'Anatomie', blurb: 'Nommer les parties.' },
        classification: { title: 'Classification', blurb: 'Familles de caractères et limites.' },
        machine: { title: 'Machine', blurb: 'Chasse fixe, Selectric.' },
        fichier: { title: 'Fichier', blurb: 'Bézier, tables, variable.' },
        raster: { title: 'Raster', blurb: 'Aliasing, hinting, opsz.' },
        espace: { title: 'Espacement', blurb: 'Approche, crénage, interlignage.' },
        echelle: { title: 'Échelle', blurb: 'Hiérarchie, rythme.' },
        appariement: { title: 'Appariement', blurb: 'Associer des polices.' },
        figma: { title: 'Vers Figma', blurb: 'Construire un glyphe.' },
        fonte: { title: 'Fonte', blurb: 'Du SVG à la fonte.' },
        variable: { title: 'Variable', blurb: 'Deux masters, un axe.' },
        italique: { title: 'Italique', blurb: 'Romain, italique et oblique.' },
        epreuve: { title: 'Épreuve', blurb: 'Composer une page.' },
        composition: { title: 'Composition', blurb: 'Espaces, langues.' },
        approche: { title: 'Approche', blurb: 'nnnn, nonon.' },
        optique: { title: 'Optique', blurb: 'Adapter le dessin au corps.' },
        neural: { title: 'Neural', blurb: 'Rêve, NIV, script.' },
        shaping: { title: 'Shaping', blurb: 'Du texte aux glyphes.' },
        interface: { title: 'Interface', blurb: 'Tester la typo en produit.' },
    },
    vox: {
        humane: 'Humane',
        garalde: 'Garalde',
        reale: 'Réale',
        didone: 'Didone',
        mecane: 'Mécane',
        linealeGrotesque: 'Linéale grotesque',
        linealeNeo: 'Linéale néo-grotesque',
        linealeGeometric: 'Linéale géométrique',
        linealeHumanist: 'Linéale humaniste',
        incise: 'Incise',
        scripte: 'Scripte',
        manuaire: 'Manuaire',
        mono: 'Mécane / mono',
    },
    faces: {
        garamond: {
            name: 'Garamond',
            anecdote:
                'Le romain parisien du XVIe siècle, outil de la langue sous François Ier. EB Garamond suit le spécimen Egenolff-Berner (1592), pas Adobe Garamond.',
            substituteNote:
                'Revival Egenolff-Berner. Le e, le a et les italiques diffèrent des coupes Adobe.',
        },
        jenson: {
            name: 'Jenson',
            anecdote:
                'Un romain vénitien majeur de 1470 : axe de plume, e à barre oblique. Cormorant en tient l’écho, pas le poinçon.',
            substituteNote:
                'Cormorant est conçu pour le titrage, avec un contraste plus marqué qu’une humane destinée au texte courant.',
        },
        baskerville: {
            name: 'Baskerville',
            anecdote:
                'L’axe se redresse, le contraste augmente. Baskerville fait fabriquer par Whatman et popularise le papier vélin ; il développe aussi une encre très noire.',
            substituteNote: 'Libre Baskerville est plus large, taillé pour l’écran.',
        },
        times: {
            name: 'Times',
            anecdote:
                'Police conçue pour le texte du journal The Times, avec une chasse étroite pour économiser la place. Source Serif présente des chasses différentes.',
            substituteNote: 'Chasse et italiques différentes. Tinos serait plus métrique.',
        },
        didot: {
            name: 'Didot',
            anecdote:
                'Rivalité franco-italienne, Empire, empattements filiformes. Cette coupe statique est fragile au corps 9 ; des tailles optiques peuvent rendre une didone lisible en texte courant.',
            substituteNote: 'Bodoni Moda est un Bodoni d’écran, pas un Didot parisien.',
        },
        slab: {
            name: 'Égyptienne',
            anecdote:
                'Première présentation connue d’une égyptienne de titrage à empattements en tablette, née pour l’affiche et la réclame.',
            substituteNote: 'Aucun substitut distinct n’est utilisé pour cette face.',
        },
        franklin: {
            name: 'Franklin',
            anecdote:
                'La grotesque américaine de texte courant : irrégulière, g encore maladroit, R plus droit qu’Helvetica. Libre Franklin en tient l’écho, pas le poinçon ATF.',
            substituteNote:
                'Revival Impallari. Plus régulière que Benton 1902. Ce n’est pas Akzidenz.',
        },
        futura: {
            name: 'Futura',
            anecdote:
                'Cercle, carré, triangle. Renner a corrigé le a trop conceptuel. La NASA l’a emportée sur la Lune — en capitales.',
            substituteNote:
                'Jost s’inspire de Futura. Le a, le j et les proportions ne sont pas ceux de Renner.',
        },
        helvetica: {
            name: 'Helvetica',
            anecdote:
                'Neue Haas Grotesk, puis le monde. Terminaisons horizontales, a fermé, R à jambe courbe. Inter est un écran, pas un Akzidenz affiné.',
            substituteNote:
                'Inter a une hauteur d’x trop haute, des terminaisons ouvertes, un R différent.',
        },
        gill: {
            name: 'Gill Sans',
            anecdote:
                'Humaniste britannique : le R calligraphié, le g binoculaire. Source Sans 3 sert ici de substitut de travail, sans filiation déclarée avec Gill Sans.',
            substituteNote:
                'Pas d’équivalent OFL fidèle. Source Sans 3 sert de linéale humaniste de travail.',
        },
        frutiger: {
            name: 'Frutiger',
            anecdote:
                'Dessinée pour être lue en mouvement, dans un aéroport. Ouverture, différenciation des glyphes, anti-Helvetica.',
            substituteNote:
                'Source Sans 3 est une humaniste de travail, pas un dérivé déclaré de Frutiger.',
        },
        courier: {
            name: 'Courier',
            anecdote:
                'Police à chasse fixe : chaque caractère occupe la même largeur, comme sur une machine à écrire à espacement constant.',
            substituteNote: 'Aucun substitut distinct n’est utilisé pour cette face.',
        },
        inter: {
            name: 'Inter',
            anecdote:
                'Une linéale contemporaine conçue pour l’écran, avec une grande hauteur d’x. Les fichiers Inter sont embarqués directement, en romain, italique et gras.',
            substituteNote: 'La famille Inter est chargée directement, sans substitution.',
        },
        fraunces: {
            name: 'Fraunces',
            anecdote:
                'Police contemporaine à empattements. Son axe de corps optique (opsz) adapte les détails du dessin à la taille prévue du texte.',
            substituteNote: 'La fonte variable originale est chargée directement.',
        },
    },
} as const;
