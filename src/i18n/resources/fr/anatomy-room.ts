export const anatomyRoomFr = {
    roomLabel: '03 · Anatomie',
    title: 'Nommer les parties',
    termNavigation: 'Parties de la lettre',
    modeNavigation: 'Mode d’étude',
    progress: '{{current}} sur {{total}}',
    previousTerm: 'Définition précédente',
    nextTerm: 'Définition suivante',
    glyphLabel: 'Afficher le glyphe {{glyph}}',
    examples: {
        label: 'Exemples · {{term}}',
        glyphs: 'Caractères de la définition',
        compare: 'Comparer les fontes',
        chooseStudy: 'Choisir cet exemple pour l’étudier',
        verifiedFiles:
            'Ces exemples commentés gardent les fichiers du cours sur lesquels les repères ont été vérifiés. Passez en mode Explorer pour observer les polices locales.',
        projectFace: 'Fonte du projet',
        roleHint: '{{role}} · {{explanation}}',
        inFamily: 'Afficher le glyphe {{glyph}} en {{family}}',
        returnToFace: 'Revenir à {{family}}',
        displayedFace: 'Fonte affichée : {{family}}',
        sources: 'Références de la définition',
        noSerif:
            'Cette linéale ne porte pas d’empattements. Choisissez un des romains ci-dessus pour les observer.',
    },
    annotation: {
        exact: 'Repère vérifié sur ce dessin.',
        unavailable: 'Cette partie ne peut pas être isolée de façon fiable sur cet exemple.',
        signedBearing:
            'Approche signée : une valeur négative signifie que le dessin dépasse sa limite de chasse.',
    },
    modes: {
        learn: {
            label: 'Apprendre',
            description:
                'Suivre les trois chapitres dans l’ordre, d’un exemple canonique vers les variations et contre-exemples.',
        },
        explore: {
            label: 'Explorer',
            description:
                'Parcourir librement les notions, les caractères et les fontes de référence.',
        },
    },
    chapters: {
        visibleForms: {
            label: 'Formes visibles',
            description: 'Traits et parties que l’on repère directement dans le dessin.',
        },
        spacesOpenings: {
            label: 'Espaces et ouvertures',
            description:
                'Contreformes, passages vers l’extérieur et distances aux limites de chasse.',
        },
        linesMetrics: {
            label: 'Lignes et métriques',
            description:
                'Repères visibles et valeurs du fichier : ils se répondent sans toujours coïncider.',
        },
    },
    exampleRoles: {
        canonical: { label: 'Exemple canonique' },
        variant: { label: 'Variation' },
        counterexample: { label: 'Contre-exemple' },
    },
    view: {
        label: 'Vue du caractère',
        controls: 'Zoom du caractère',
        level: 'Niveau de zoom',
        zoomOut: 'Réduire',
        zoomIn: 'Agrandir',
        fit: 'Ajuster',
        percent: '{{value}} %',
        fitHint: '100 % · vue ajustée',
        panHint: 'Déplacer : glisser ou flèches',
        showAllGuides: 'Afficher toutes les lignes du fichier',
        focusGuides: 'Revenir aux lignes utiles',
    },
    status: {
        loading: 'Lecture du fichier…',
        fileError: 'Impossible de lire le fichier de fonte.',
        missingGlyph: 'Ce caractère n’est pas disponible dans cette fonte.',
    },
    metrics: {
        advance: 'Chasse',
        leftBearing: 'Approche G',
        rightBearing: 'Approche D',
    },
    binocular: {
        yes: 'g à deux étages : une panse en haut, une boucle en bas. Cette boucle peut rester ouverte.',
        no: 'Ce g n’a pas deux contrepoinçons fermés. Cela ne suffit pas à déterminer la présence d’une oreille ou d’une boucle ouverte ; comparez les trois romains proposés.',
    },
    footer: 'Contours et métriques lus dans le fichier{{family}}. Une annotation rouge n’est affichée que si son placement a été vérifié pour ce glyphe et cette face ; sinon aucun repère anatomique n’est tracé.',
    terms: {
        stem: {
            examples:
                'H : deux fûts reliés ; n : deux fûts de bas-de-casse ; l : un fût isolé. o sert de contre-exemple : sa courbe ne contient pas d’aste verticale.',
            exampleNotes: {
                canonical:
                    'Dans le H d’EB Garamond, deux fûts verticaux portent la construction de la capitale et sont reliés par une barre.',
                variantA:
                    'Dans le n de Libre Baskerville, les deux fûts verticaux donnent le rythme de base du bas-de-casse.',
                variantB:
                    'Dans le l de Bodoni Moda, le fût isolé révèle nettement son épaisseur et ses empattements.',
                counterexample:
                    'Le o d’EB Garamond est construit par une courbe fermée : il n’offre pas d’aste verticale distincte.',
            },
            title: 'Aste',
            gloss: 'Stem',
            definition:
                'Trait principal, généralement vertical, qui porte la construction d’une lettre. Ici, les traits du n et du H sont des fûts ou montants ; la hampe et le jambage désignent les portions qui dépassent respectivement la hauteur d’x et la ligne de base.',
        },
        bowl: {
            examples:
                'o : panse presque autonome ; d : panse adossée à un fût ; B : deux panses superposées. c reste ouvert et sert de contre-exemple.',
            exampleNotes: {
                canonical:
                    'Le o d’EB Garamond montre une panse presque autonome : un trait courbe fermé autour d’une contreforme.',
                variantA:
                    'Dans le d de Libre Baskerville, la panse se ferme contre le fût et partage sa jonction.',
                variantB:
                    'Le B de Source Serif 4 superpose deux panses de proportions différentes.',
                counterexample:
                    'Le c d’EB Garamond reste ouvert : sa courbe ne forme donc pas une panse entièrement fermée.',
            },
            title: 'Panse',
            gloss: 'Bowl',
            definition:
                'Trait courbe fermé qui entoure une contreforme. Dans le o, la panse constitue presque tout le dessin visible.',
        },
        counter: {
            examples:
                'o : contreforme fermée ; c : contreforme ouverte ; e : œil fermé avec une ouverture voisine. I ne possède pas de contreforme.',
            exampleNotes: {
                canonical:
                    'Le o d’EB Garamond enferme une contreforme fermée, dessinée comme un contour intérieur dans le fichier.',
                variantA:
                    'Le c de Source Sans 3 garde une contreforme ouverte : le blanc communique directement avec l’extérieur.',
                variantB:
                    'Dans le e de Libre Baskerville, l’œil est une contreforme fermée, voisine de l’ouverture sous la barre.',
                counterexample:
                    'Le I d’EB Garamond possède de l’espace autour de lui, mais aucune contreforme intérieure.',
            },
            title: 'Contrepoinçon',
            gloss: 'Counter',
            definition:
                'Espace blanc entièrement ou partiellement enclos dans une lettre, aussi nommé contreforme. Une contreforme fermée correspond souvent à un contour intérieur dans le fichier ; une contreforme ouverte, comme celle du c, n’a pas de contour séparé.',
        },
        serif: {
            examples:
                'I garalde : empattements bien isolés ; n didone : filets très fins ; E égyptien : tablettes massives. Le n d’Inter montre leur absence.',
            exampleNotes: {
                canonical:
                    'Le I d’EB Garamond isole clairement ses empattements de tête et de pied, avec un congé visible.',
                variantA:
                    'Le n de Bodoni Moda pousse le contraste jusqu’à des empattements très fins aux extrémités des fûts.',
                variantB:
                    'Le E de Roboto Slab montre des empattements en tablette, épais et peu contrastés.',
                counterexample:
                    'Le n d’Inter est une linéale : ses traits se terminent sans empattement.',
            },
            title: 'Empattement',
            gloss: 'Serif',
            definition:
                'Petit trait terminal ajouté au début ou à la fin d’un trait principal. Sa forme varie du filet à la tablette ; une linéale n’en porte pas.',
        },
        shoulder: {
            examples:
                'n : une épaule ; h : une épaule après la hampe ; m : deux épaules. La courbe basse du u n’est pas une épaule.',
            exampleNotes: {
                canonical:
                    'Dans le n d’EB Garamond, l’épaule part du premier fût et redescend vers le second.',
                variantA:
                    'Dans le h de Libre Baskerville, l’épaule se déploie à côté d’une hampe haute.',
                variantB:
                    'Le m de Source Serif 4 répète deux épaules et permet d’en comparer le rythme.',
                counterexample:
                    'Le u d’EB Garamond possède une jonction courbe en partie basse, mais pas l’épaule supérieure du n.',
            },
            title: 'Épaule',
            gloss: 'Shoulder',
            definition:
                'Trait courbe qui se déploie à partir d’un fût dans le h, le m ou le n. Sa tension et son raccord participent au rythme de la face.',
        },
        aperture: {
            examples:
                'c garalde : passage entre les terminaisons ; e humaniste : ouverture sous la barre ; s néo-grotesque : deux ouvertures. o est fermé.',
            exampleNotes: {
                canonical:
                    'Le c d’EB Garamond montre l’ouverture entre ses deux terminaisons : le blanc intérieur communique avec l’extérieur.',
                variantA:
                    'Dans le e de Source Sans 3, l’ouverture relie la contreforme à l’extérieur sous la barre.',
                variantB:
                    'Le s d’Inter possède deux ouvertures orientées en sens opposés, plus resserrées.',
                counterexample:
                    'Le o d’EB Garamond enferme entièrement sa contreforme : il ne possède pas d’ouverture.',
            },
            title: 'Ouverture',
            gloss: 'Aperture',
            definition:
                'Passage qui relie une contreforme partiellement enclose à l’extérieur. Sa largeur et son orientation changent fortement d’une face à l’autre.',
        },
        terminal: {
            examples:
                'c : deux terminaisons ; s : extrémités orientées ; f : bout du crochet. Sur un I à empattements, les fins de traits sont des empattements.',
            exampleNotes: {
                canonical:
                    'Le c d’EB Garamond expose deux fins de trait libres, chacune avec sa coupe propre.',
                variantA:
                    'Le s de Libre Baskerville montre deux terminaisons dont l’orientation équilibre l’axe sinueux de la lettre.',
                variantB:
                    'Le f de Source Serif 4 se termine librement au bout de son crochet supérieur.',
                counterexample:
                    'Sur le I d’EB Garamond, les fins du trait principal portent des empattements : on ne les décrit pas comme de simples terminaisons.',
            },
            title: 'Terminaison',
            gloss: 'Terminal',
            definition:
                'Fin libre d’un trait qui ne porte pas d’empattement. Elle peut être en boule, en goutte, effilée ou coupée.',
        },
        crossbar: {
            examples:
                'H : barre entre les fûts ; A : barre entre les diagonales ; e : barre intérieure. Dans t, il s’agit plus précisément d’un trait transversal.',
            exampleNotes: {
                canonical:
                    'Dans le H d’EB Garamond, la barre horizontale relie les deux fûts de capitale.',
                variantA:
                    'Dans le A de Libre Baskerville, la barre relie deux traits diagonaux et règle l’ouverture interne.',
                variantB: 'Dans le e de Source Serif 4, la barre traverse la forme et borde l’œil.',
                counterexample:
                    'Le trait horizontal du t d’EB Garamond croise un fût : les glossaires anglais le distinguent comme cross stroke.',
            },
            title: 'Barre',
            gloss: 'Crossbar',
            definition:
                'Trait horizontal qui relie deux traits ou traverse une forme, comme dans H, A ou e. Le trait de t ou f peut être distingué comme trait transversal.',
        },
        ear: {
            examples:
                'Comparez le g de trois romains : angle, longueur et raccord de l’oreille varient. Le g à un étage de Jost n’en possède pas.',
            exampleNotes: {
                canonical:
                    'Le g à deux étages d’EB Garamond porte une oreille nette en haut à droite de la panse.',
                variantA:
                    'L’oreille du g de Libre Baskerville change d’angle et de longueur tout en gardant la même position anatomique.',
                variantB:
                    'Dans Source Serif 4, le raccord de l’oreille au g est plus sobre et permet une troisième comparaison.',
                counterexample:
                    'Le g à un étage de Jost n’a ni panse supérieure ni oreille de g à deux étages.',
            },
            title: 'Oreille',
            gloss: 'Ear',
            definition:
                'Petit appendice de la panse du g, généralement en haut à droite. Sa présence dépend du dessin, pas seulement du nombre d’étages.',
        },
        loop: {
            examples:
                'Comparez les g à deux étages : largeur du lobe inférieur, ouverture et liaison varient. Le g à un étage de Jost n’a pas cette construction.',
            exampleNotes: {
                canonical:
                    'Le g d’EB Garamond montre un lobe inférieur relié à la panse supérieure par une liaison étroite.',
                variantA:
                    'Dans Libre Baskerville, la boucle inférieure change de largeur, d’axe et de raccord.',
                variantB:
                    'Le g de Source Serif 4 rappelle qu’une boucle peut rester partiellement ouverte sans cesser d’appartenir à un g à deux étages.',
                counterexample:
                    'Le g à un étage de Jost descend en un seul mouvement et ne possède pas la boucle inférieure d’un g à deux étages.',
            },
            title: 'Boucle',
            gloss: 'Loop',
            definition:
                'Lobe inférieur du g à deux étages, relié à la panse supérieure par une liaison. Il entoure souvent une contreforme et peut rester partiellement ouvert.',
        },
        tail: {
            examples:
                'Q garalde et Q didone : deux queues très différentes ; y : jambage qui peut prendre valeur de queue. Le j reste d’abord un jambage.',
            exampleNotes: {
                canonical:
                    'Dans le Q d’EB Garamond, la queue prolonge l’ovale et sort sous la ligne de base.',
                variantA:
                    'Le Q de Bodoni Moda transforme la queue en geste plus contrasté et spectaculaire.',
                variantB:
                    'Le jambage du y de Libre Baskerville se prolonge en une sortie courbe que certains glossaires nomment queue.',
                counterexample:
                    'La descente du j d’EB Garamond est d’abord un jambage inférieur ; toute partie descendante n’est pas automatiquement une queue.',
            },
            title: 'Queue',
            gloss: 'Tail',
            definition:
                'Prolongement souvent descendant et parfois décoratif, particulièrement caractéristique du Q. Selon les glossaires, le terme peut aussi couvrir le y ou le trait diagonal du R.',
        },
        ascender: {
            examples:
                'd : hampe au-dessus de la panse ; h : au-dessus de l’épaule ; l : hampe isolée. Á montre pourquoi la métrique hhea peut monter plus haut.',
            exampleNotes: {
                canonical:
                    'Dans le d d’EB Garamond, la hampe est la portion visible du fût située au-dessus de la hauteur d’x.',
                variantA:
                    'Dans le h de Libre Baskerville, la hampe dépasse la hauteur d’x avant que l’épaule ne commence.',
                variantB:
                    'Le l de Source Serif 4 isole la hampe et permet d’en lire directement la hauteur visible.',
                counterexample:
                    'L’accent du Á peut pousser les limites verticales et les métriques de composition plus haut, sans devenir une hampe de bas-de-casse.',
            },
            title: 'Hampe',
            gloss: 'Ascender',
            definition:
                'Partie visible d’une lettre bas-de-casse qui dépasse la hauteur d’x. Elle ne doit pas être confondue avec les valeurs ascender de hhea ou OS/2, utilisées pour la mise en ligne et susceptibles de se trouver plus haut.',
        },
        descender: {
            examples:
                'p : jambage droit ; y : descente courbe ; g : boucle sous la ligne. La queue du Q n’est pas un jambage de bas-de-casse.',
            exampleNotes: {
                canonical:
                    'Dans le p d’EB Garamond, le jambage inférieur prolonge le fût sous la ligne de base.',
                variantA:
                    'Le y de Libre Baskerville descend sous la ligne de base par un trait courbe et oblique.',
                variantB:
                    'Dans le g de Source Serif 4, la boucle occupe la zone des jambages sous la ligne de base.',
                counterexample:
                    'Le Q de Bodoni Moda peut descendre sous la ligne de base, mais son prolongement est une queue de capitale, pas un jambage de bas-de-casse.',
            },
            title: 'Jambage inférieur',
            gloss: 'Descender',
            definition:
                'Partie visible d’une lettre bas-de-casse qui descend sous la ligne de base, aussi appelée descendante. La valeur descender de hhea ou OS/2 est une métrique de composition distincte.',
        },
        baseline: {
            examples:
                'n et H : appui sur la ligne ; p : panse au-dessus et jambage en dessous. o peut dépasser légèrement pour paraître aligné.',
            exampleNotes: {
                canonical:
                    'Les pieds des fûts du n d’EB Garamond s’alignent directement sur la ligne de base.',
                variantA:
                    'La base plate du H de Libre Baskerville s’aligne sur le même repère horizontal.',
                variantB:
                    'Dans le p de Source Serif 4, la panse reste au-dessus tandis que le jambage traverse la ligne.',
                counterexample:
                    'Le o d’EB Garamond peut descendre légèrement sous la ligne par dépassement optique tout en paraissant aligné.',
            },
            title: 'Ligne de base',
            gloss: 'Baseline',
            definition: 'Ligne sur laquelle s’asseyent les lettres. y = 0 dans le fichier.',
        },
        xheight: {
            examples:
                'x : lettre de référence ; n : sommet proche du repère ; e : hauteur comparable. o peut le dépasser légèrement par correction optique.',
            exampleNotes: {
                canonical:
                    'Le sommet plat du x d’EB Garamond donne la référence la plus directe de la hauteur d’x.',
                variantA:
                    'Le sommet de l’épaule du n de Libre Baskerville se place autour de la hauteur d’x.',
                variantB:
                    'Le e de Source Serif 4 permet de comparer la hauteur apparente d’une forme courbe et barrée.',
                counterexample:
                    'Le o d’EB Garamond peut dépasser légèrement la hauteur d’x : ce dépassement optique ne change pas la métrique.',
            },
            title: 'Hauteur d’x',
            gloss: 'x-height',
            definition:
                'Repère vertical entre la ligne de base et le sommet des bas-de-casse sans extension. Lorsqu’elle est présente, la valeur OS/2 sxHeight le définit dans le fichier ; sinon, la hauteur du contour du x sert d’observation de repli.',
        },
        capheight: {
            examples:
                'H, E et T : sommets plats ; O : sommet arrondi pouvant dépasser le repère pour paraître de même hauteur.',
            exampleNotes: {
                canonical:
                    'Le H d’EB Garamond mesure la hauteur de capitale sur un sommet plat, depuis la ligne de base.',
                variantA:
                    'Le E de Libre Baskerville confirme le même repère avec une autre capitale à sommet plat.',
                variantB:
                    'Le T de Source Serif 4 donne une troisième lecture plate de la hauteur de capitale.',
                counterexample:
                    'Le O de Bodoni Moda peut dépasser le repère par correction optique sans définir une hauteur de capitale différente.',
            },
            title: 'Hauteur de capitale',
            gloss: 'Cap height',
            definition:
                'Repère vertical entre la ligne de base et le sommet des capitales plates. Lorsqu’elle est présente, la valeur OS/2 sCapHeight le définit dans le fichier ; sinon, la hauteur du contour d’une capitale plate comme H sert d’observation de repli. Ce repère reste distinct de la hauteur visible des hampes : selon la face, un d peut monter plus haut qu’un H.',
        },
        sidebearing: {
            examples:
                'A et H : approches autour de bords obliques ou droits ; T : approche parfois très serrée ou négative. V permet de distinguer approche et crénage de paire.',
            exampleNotes: {
                canonical:
                    'Le A d’EB Garamond montre deux distances latérales signées entre ses contours obliques et les limites de chasse.',
                variantA:
                    'Le H de Libre Baskerville montre des approches réglées autour de deux fûts droits.',
                variantB:
                    'Le T de Bodoni Moda peut porter une approche très faible ou négative : son encre dépasse alors une limite de chasse.',
                counterexample:
                    'Le V de Source Serif 4 possède ses propres approches ; la correction de l’écart dans une paire comme AV relève du crénage.',
            },
            title: 'Approche',
            gloss: 'Sidebearing',
            definition:
                'Distance signée entre l’encre et chacune des limites de chasse du glyphe. Elle peut être positive, nulle ou négative. Le crénage est une correction supplémentaire appliquée à une paire.',
        },
    },
} as const;
