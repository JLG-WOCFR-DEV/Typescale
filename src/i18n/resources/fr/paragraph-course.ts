export const paragraphCourseFr = {
    title: 'La construction du paragraphe',
    label: '24 · Édition',
    intro: 'Le paragraphe organise une pensée avant d’organiser une page. Ses débuts, ses blancs et ses retraits donnent des repères au lecteur.',
    contents: 'Dans ce chapitre',
    backToContents: 'Retour au sommaire',
    open: 'Lire le cours sur le paragraphe',
    back: 'Revenir au cours',
    workshop: 'Ouvrir l’atelier d’édition',
    optional:
        'Pour voir ces décisions à l’échelle de la page, poursuivez dans Maquette et Livre. L’atelier d’édition permet aussi de comparer notes, légendes et tableaux.',
    layout: 'Voir Maquette',
    book: 'Voir Livre',
    synthetic:
        'Textes et références fictifs, rédigés pour ces exemples. La famille active compose les spécimens ; IBM Plex compose les explications.',
    scope: 'Ces exemples concernent la composition latine horizontale de gauche à droite. Les conventions varient selon les écritures, les genres et les maisons d’édition.',
    sections: {
        paragraphs: {
            title: 'Du sens à la forme',
            definition:
                'Un paragraphe développe une unité de sens. Le retour automatique à la ligne dépend de la largeur disponible ; il ne crée pas un nouveau paragraphe. Un saut de ligne forcé poursuit le même paragraphe, tandis qu’un nouveau paragraphe ouvre une nouvelle unité.',
            principle:
                'Deux repères courants signalent la transition : l’alinéa, retrait de la première ligne, ou un espacement entre paragraphes. Le même texte ci-dessous montre leur effet sur le rythme.',
            indent: 'Alinéa de première ligne',
            gap: 'Espacement entre paragraphes',
            indentNote:
                'Le deuxième paragraphe commence en retrait de 1,5 em, sans blanc ajouté entre les paragraphes. Ici, 1 em vaut le corps du texte.',
            gapNote:
                'Les départs restent alignés ; un blanc de 0,75 em sépare les unités. Ce blanc est distinct de l’interligne, qui règle les lignes d’un même paragraphe.',
            caution:
                'Ces valeurs illustrent deux choix, pas des normes. Un alinéa doit rester perceptible sans isoler la première ligne. Cumuler un grand retrait et un grand blanc signale deux fois la même rupture ; réservez cette combinaison à un effet éditorial voulu.',
            craft: 'Dans un logiciel de mise en page, utilisez le style de paragraphe : retrait de première ligne et espace avant ou après. Des espaces tapés ou des paragraphes vides rendent la composition fragile.',
        },
        indents: {
            title: 'Retraits et alignements',
            definition:
                'Le retrait de bloc décale toutes les lignes : il peut isoler une citation longue. Le retrait suspendu, dit aussi négatif, laisse la première ligne en avant et décale les suivantes. Il aide à distinguer une entrée de sa continuation dans une bibliographie ou une liste.',
            block: 'Retrait de bloc',
            hanging: 'Retrait suspendu',
            blockText:
                'Un passage cité prend une place distincte dans la page. Toutes ses lignes partagent le même retrait ; le lecteur perçoit un changement de voix.',
            entry: 'Morel, Camille. Les chemins de la page. Éditions de la Rive, 2026. Référence fictive destinée à montrer l’alignement des lignes suivantes.',
            blockNote:
                'Tout le bloc recule de 1,5 em. Le retrait concerne sa position, pas seulement sa première ligne.',
            hangingNote:
                'La première ligne reste au bord ; les suivantes reculent de 1,5 em. Dans une liste, le signe ou le numéro occupe cet espace en avant du texte.',
            caution:
                'Le blanc doit laisser une largeur de lecture suffisante, surtout dans une colonne étroite. La taille du retrait dépend du contenu et de la mesure ; une citation peut aussi être distinguée par le corps ou l’espacement.',
        },
        initials: {
            title: 'Lettrines et initiales',
            definition:
                'Une lettrine est une initiale agrandie qui descend dans plusieurs lignes ; le texte l’habille. Une initiale surélevée grandit au-dessus de la ligne tout en restant sur sa ligne de base. Les deux marquent une ouverture, avec un encombrement différent.',
            drop: 'Lettrine descendante',
            raised: 'Initiale surélevée',
            dropNote:
                'La lettrine vise ici trois lignes. Le haut de la capitale et la ligne de base finale sont les repères d’alignement ; un A et un L n’exigent pas le même blanc optique.',
            raisedNote:
                'L’initiale partage la ligne de base du texte. Elle augmente la hauteur de l’ouverture sans créer une réserve sur les lignes suivantes.',
            caution:
                'Une lettrine n’est pas nécessaire à chaque paragraphe. Réservez-la à un seuil identifiable. Avec un guillemet ouvrant, décidez si la ponctuation précède l’initiale ou participe à la lettrine ; vérifiez ensuite l’habillage et la continuité du mot.',
            limits: 'L’alignement exact dépend des métriques de la fonte et du moteur de composition. Si le navigateur ne prend pas en charge l’alignement sur trois lignes, cet exemple utilise une initiale flottante approximative. Une épreuve reste nécessaire pour l’impression.',
        },
        openings: {
            title: 'Ouvrir un chapitre',
            definition:
                'Le titre, le blanc qui suit et le premier paragraphe composent un seuil. Dans de nombreuses traditions du livre latin, ce premier paragraphe commence sans alinéa : le titre annonce déjà son début. Les paragraphes suivants reprennent l’alinéa choisi.',
            example: 'Ouverture et reprise du rythme',
            chapter: 'Le seuil du chapitre',
            subheading: 'Un changement de section',
            note: 'Après chaque titre, le texte part au bord. L’alinéa revient au deuxième paragraphe ; l’espacement plus ample appartient au changement de section.',
            caution:
                'C’est une convention, pas une obligation. Une charte peut choisir un autre système. Un simple changement de page ne transforme pas à lui seul un paragraphe en ouverture de section ; conservez la logique du texte.',
            synthesis:
                'Le corps, l’interligne et la largeur règlent la lecture à l’intérieur du paragraphe. L’alinéa et le blanc règlent les relations entre paragraphes. Les titres et les initiales règlent les seuils. Choisissez un système lisible, puis gardez-le cohérent.',
        },
    },
    sample: {
        first: 'La page s’ouvre sur une cour silencieuse. Une table reçoit les livres laissés par les visiteurs ; chacun y retrouve le passage qu’il voulait conserver.',
        second: 'Au matin, la lumière se déplace sur le papier. Le lecteur reprend son chemin, reconnaît une idée nouvelle et poursuit la phrase sans perdre le fil.',
    },
    sources: 'Sources et prolongements',
    sourceIndent: 'Matthew Butterick — First-line indents (EN)',
    sourceGap: 'Matthew Butterick — Space between paragraphs (EN)',
    sourceOpening: 'Chicago — Premier paragraphe après un titre (EN)',
    sourceInitial: 'W3C — Initial letters, projet de spécification (EN)',
};
