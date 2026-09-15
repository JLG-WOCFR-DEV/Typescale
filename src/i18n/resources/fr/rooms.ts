export const roomsFr = {
    ductus: {
        roomLabel: '01 · Ductus',
        title: 'La main avant le plomb',
        controls: {
            nib: 'Bec',
            evenStroke: 'Trait égal',
            angle: 'Angle',
            nibAngle: 'Angle du bec',
            letters: 'Lettres de construction',
            letter: 'Tracer la lettre {{letter}}',
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
            stress: 'Axe du contraste sur le o réel : {{angle}}° depuis la verticale, rapport plein / délié {{ratio}}{{suffix}}',
            weakStress: ' — trop régulier pour parler de ductus.',
            measured: '.',
        },
        copy: {
            translation:
                'Le ductus (même mot en anglais) est l’ordre et la direction des traits. Un bec large tenu à 30° produit le contraste d’une humane : pas la pression, l’angle.',
            expansion:
                'Translation : le bec est un segment. L’épaisseur naît de l’angle entre le fil du bec et le geste. Expansion : plume pointue, pression. C’est le contraste des didones, pas celui des garaldes.',
            noPen: '{{className}} n’hérite pas du calame. Le ruban à trait égal est honnête ; le bec, ici, est un anachronisme à tourner pour voir ce qui manque.',
            pen: 'Angle proposé pour {{faceName}} : {{angle}}° — à comparer à l’axe mesuré sur le glyphe de droite{{substitute}}.',
            substitute: ' (substitut)',
            honesty:
                'À gauche : construction. À droite : contour lu dans le woff2, pas un fillText.',
        },
    },
    writing: {
        roomLabel: '02 · Écriture',
        title: 'De la pierre au romain',
        eraNavigation: 'Époques',
        source: 'Source : {{label}}',
        sansBreak:
            '{{faceName}} n’hérite pas de cette ligne. C’est un refus du calame, pas une caroline accélérée.',
        alphabetBody:
            'Notre alphabet associe deux traditions. Les capitales monumentales fournissent un repère durable ; les minuscules viennent surtout des pratiques manuscrites. Un fichier OpenType contient encore les deux.',
        stoneHand: 'Pierre · main',
        keyboardHint: 'Flèches gauche / droite pour parcourir. {{current}} / {{total}}.',
        caroline: {
            ariaLabel: 'Repères documentaires de la minuscule caroline',
            corbie: 'Premiers exemples · Maurdramne',
            tours: 'Réforme et fixation · Alcuin',
            noFacsimile:
                'Aucun fac-similé reconstruit : consulter le manuscrit cité dans la source.',
        },
        eras: {
            pierre: {
                year: 'Ier s.',
                title: 'Capitalis',
                gloss: 'Square capitals',
                honesty:
                    'Cinzel, OFL, d’après l’inscription. Ce n’est pas le Trajan de la colonne, ni Adobe Trajan.',
                body: 'La capitale monumentale est ici notre repère gravé. Les capitales carrées ont aussi circulé dans le livre manuscrit. Pas de bas-de-casse, pas de j ni de u distincts, peu d’espace entre les mots.',
            },
            onciale: {
                year: 'IVe s.',
                title: 'Onciale',
                gloss: 'Uncial',
                honesty: 'Schéma pédagogique. Pas une onciale historique, pas une fonte d’époque.',
                body: 'Le calame accélère. Les angles s’arrondissent, le calame pose des pleins plus souples. On n’est plus dans le ciseau : on est dans la page.',
            },
            caroline: {
                year: 'IXe s.',
                title: 'Caroline',
                gloss: 'Carolingian minuscule',
                honesty:
                    'Repères documentaires, sans fac-similé reconstruit. La caroline est une écriture livresque issue de plusieurs traditions et centres.',
                body: 'Premiers exemples à Corbie sous Maurdramne, puis réforme et fixation de la graphie à Tours sous Alcuin. Cette minuscule lisible et régulière servira plus tard de modèle à l’écriture humanistique.',
                sourceLabel: 'BnF · La Renaissance culturelle carolingienne',
            },
            gothique: {
                year: 'XIIIe s.',
                title: 'Textura',
                gloss: 'Blackletter',
                honesty: 'Schéma de compression, pas une Fraktur ni une Textura de missel.',
                body: 'Plus de livres, moins de peau. L’écriture se tasse, se brise, devient un textile. Ce n’est pas une régression : c’est une économie de la page.',
            },
            humaniste: {
                year: '1465',
                title: 'Littera antiqua',
                gloss: 'Humanist roman',
                honesty:
                    'Cormorant tient lieu de Jenson. Ce n’est pas le poinçon vénitien. Les humanistes croyaient retrouver l’Antique : ils copiaient la caroline.',
                body: 'Sweynheym et Pannartz impriment un romain à Subiaco en 1465 ; Jenson en propose un autre à Venise en 1470. Les humanistes croient retrouver l’Antique en prenant la caroline pour modèle : une méprise féconde.',
            },
            romain: {
                year: '1530',
                title: 'Poinçon',
                gloss: 'Punchcut roman',
                honesty:
                    'Le romain du cours, ou son substitut. L’italique n’est pas ce romain penché : c’est une autre écriture, chancellerie, que Griffo grave pour Alde.',
                body: 'Garamond, puis tout le labeur occidental. Capitales de pierre et minuscules de la main cohabitent dans le même casier, puis dans le même fichier. Quinze siècles, un glyphe.',
            },
        },
    },
    anatomy: {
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
                    variantB:
                        'Dans le e de Source Serif 4, la barre traverse la forme et borde l’œil.',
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
    },
    classification: {
        roomLabel: '04 · Classification',
        title: 'Vox, sans naïveté',
        currentClass: '{{faceName}}, selon la grille : {{className}}.',
        belongs: ' C’est ici.',
        different: ' La fiche ouverte est {{className}}.',
        methodology:
            'Maximilien Vox, 1954. L’ATypI s’en est servie, puis l’a abandonnée en 2021 : trop latine, trop sourde aux hybrides, trop faible dès que le fichier devient variable. On la garde comme grille d’atelier, pas comme loi.',
        courseHits: 'Dans le cours : {{faces}}{{substitute}}.',
        substitute: ' (substitut)',
        exampleAbbr: 'ex.',
        exercise: 'Exercice : classer cinq lettres',
        entries: {
            humane: {
                period: 'Venise, 1470',
                cue: 'Axe de plume, e à barre oblique, peu de contraste.',
                definition:
                    'Un des grands romains vénitiens des débuts. Jenson, 1470 : l’écriture encore visible dans le plomb.',
                missing: 'Aucun exemple n’est disponible.',
            },
            garalde: {
                period: 'Paris / Venise, XVIe',
                cue: 'Axe oblique, contraste plus net, italique autonome.',
                definition: 'Alde, Griffo, Garamond. L’outil de la langue française imprimée.',
                missing: 'Aucun exemple n’est disponible.',
            },
            reale: {
                period: 'XVIIIe – XXe',
                cue: 'Axe qui se redresse, contraste accru, irrationnels encore vivants.',
                definition:
                    'Baskerville, puis Times : une réale de labeur, pas une garalde déguisée.',
                missing: 'Aucun exemple n’est disponible.',
            },
            didone: {
                period: 'Empire',
                cue: 'Axe vertical, serifs filiformes, fort contraste.',
                definition:
                    'Didot, Bodoni. Titrage souverain ; en labeur, la lisibilité dépend fortement de la coupe et de sa taille optique.',
                missing: 'Aucun exemple n’est disponible.',
            },
            mecane: {
                period: '1815',
                cue: 'Empattements en tablette, construction industrielle.',
                definition:
                    'L’égyptienne s’impose dans l’affiche. Figgins en montre une des premières fontes slab-serif de titrage connues.',
                missing: 'Aucun exemple n’est disponible.',
            },
            linealeGrotesque: {
                period: 'XIXe',
                cue: 'Sans empattement, g maladroit, irrégulière.',
                definition: 'Akzidenz, Franklin. Les premières linéales, encore artisanales.',
                missing: 'Aucun exemple n’est disponible.',
            },
            linealeNeo: {
                period: '1957',
                cue: 'Terminaisons horizontales, a fermé, rythme régulier.',
                definition:
                    'Helvetica, Univers. La neutralité comme programme — contestable, et c’est le cours.',
                missing: 'Aucun exemple n’est disponible.',
            },
            linealeGeometric: {
                period: '1927',
                cue: 'Cercle, carré, triangle. Pas de ductus.',
                definition: 'Futura. Un o qui n’hérite pas du calame.',
                missing: 'Aucun exemple n’est disponible.',
            },
            linealeHumanist: {
                period: '1928 – 1975',
                cue: 'Ouverture, g binoculaire ou R calligraphié, anti-grotesque.',
                definition: 'Gill, puis Frutiger : lisible en mouvement, pas un Helvetica adouci.',
                missing: 'Aucun exemple n’est disponible.',
            },
            incise: {
                period: 'pierre → XXe',
                cue: 'Terminaisons évasées, comme taillées.',
                definition: 'Trajan, Optima. L’incise n’est pas une linéale ni une garalde.',
                missing:
                    'Optima / Trajan : à fournir. Cinzel dans Écriture n’est pas une incise de labeur.',
            },
            scripte: {
                period: 'chancellerie',
                cue: 'Lettres liées, pente d’écriture.',
                definition: 'Les scriptes imitent la main liée. Ce n’est pas un romain penché.',
                missing: 'Pas de scripte dans la bibliothèque du cours.',
            },
            manuaire: {
                period: 'main posée',
                cue: 'Dessin de lettrine, pas une cursive liée.',
                definition: 'Manuaires : la main, mais lettre à lettre, comme une capitale ornée.',
                missing: 'Pas de manuaire dans la bibliothèque du cours.',
            },
            mono: {
                period: '1855 / 1955',
                cue: 'Chasse unique, pas de crénage.',
                definition:
                    'La machine impose la grille. Courier n’est pas une mécane à empattements libres.',
                missing: 'Aucun exemple n’est disponible.',
            },
        },
        drill: {
            completion:
                'La grille aide à voir. Elle ment dès qu’une face est hybride, ou dès que le substitut n’est pas l’originale. C’est le point.',
            restart: 'Recommencer',
            back: 'Retour à la grille',
            substitute: 'Substitut : {{cssFamily}}, pas {{faceName}}. {{trap}}',
            question: 'Quelle classe Vox vise-t-on ?',
            correct: 'Oui.',
            incorrect: 'Non — {{className}}.',
            abandon: 'Abandonner',
            showScore: 'Voir le score',
            nextLetter: 'Lettre suivante',
            traps: {
                garaldeA: 'Observez l’axe et la construction du a.',
                didoneO: 'Observez l’axe vertical et le contraste.',
                geoO: 'On vise la classe, pas le nom commercial.',
                grotG: 'Le g encore maladroit : l’esprit du XIXe, pas Haas 1957.',
                neoR: 'La jambe du R, déjà, trahit.',
                monoM: 'Même le m doit tenir dans la chasse unique.',
            },
        },
    },
    machine: {
        roomLabel: '05 · Machine',
        title: 'Le chariot avance d’un cran',
        labels: {
            machine: 'Machine',
            romanGaramond: 'Romain (Garamond)',
            substituteAbbr: 'subst.',
            input: 'Saisir',
            fixedPitch: 'Chasse fixe',
            gloss: 'Fixed pitch',
            space: 'espace',
            units: 'u.e.',
        },
        samples: { mm: 'millimètre', im: 'i / m', av: 'AV', ham: 'Hamburgevons' },
        copy: {
            body: 'IBM, Howard Kettler, 1955. Chaque caractère paie le même loyer : le i maigre et le m large, le point et le W. Le chariot ne sait pas reculer d’un demi-cadratin. Pas de crénage : la collision des types l’interdit.',
            selectric:
                'La Selectric (1961) remplace les barres par une boule. Le geste change, le pas non. L’exception — la Composer, 1966 — est déjà une autre machine : elle redevient proportionnelle.',
            honesty:
                'Courier Prime, OFL. Ce n’est pas le Courier IBM, ni une boule Selectric. C’est assez juste pour enseigner la chasse fixe.',
            next: 'Le crénage est une correction du romain, pas de la machine. Salle 08.',
        },
        status: { loading: 'Lecture du fichier…', advance: '{{character}}, chasse {{advance}}' },
        metrics: {
            pair: 'Le i machine : {{iM}} em. Le m : {{mM}} em. Même pas. Sur {{faceName}}{{substitute}} : {{iR}} / {{mR}}.',
            ratio: '« {{text}} » tient dans {{ratio}} de la ligne machine. Les deux rangées sont posées glyphe après glyphe, table hmtx, sans crénage.',
        },
    },
    file: {
        roomLabel: '06 · Fichier',
        title: 'Le fichier n’est pas la lettre',
        layerNavigation: 'Couches du fichier',
        glyphLabel: 'Afficher le glyphe {{glyph}}',
        selectionGroups: { glyphs: 'Glyphes à inspecter' },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
        },
        layers: {
            contours: {
                title: 'Contours',
                gloss: 'Outlines',
                copy: 'WOFF2 est une enveloppe. Dedans, le dessin est presque toujours TrueType : une courbe, un point de contrôle. Le Bézier cubique d’Illustrator, c’est CFF — une autre table.',
            },
            tables: {
                title: 'Tables',
                gloss: 'Tables',
                copy: 'Un OpenType est un annuaire. name, OS/2, hmtx, glyf ou CFF, GPOS. On lit ce qui est dans ce fichier, pas un schéma générique.',
            },
            variable: {
                title: 'Variable',
                gloss: 'Variable',
                copy: 'La table fvar dit les axes. L’interpolation, ici, est celle du navigateur : fontkit lit fvar sur ce woff2, mais n’instancie pas le glyphe. On ne dessine pas une variation que le parseur n’a pas produite.',
            },
        },
        outline: {
            quadratic: 'TrueType · quadratique',
            cubic: 'CFF · cubique',
            mixed: 'Mixte',
            empty: 'Pas de dessin',
        },
        summaries: {
            plot: '{{outline}}. {{quadratic}} quadratiques, {{cubic}} cubiques, {{lines}} segments sur ce {{char}}.',
            file: '{{postscriptName}}. {{glyphs}} glyphes, {{units}} u.e.',
            sheet: '{{familyName}} · {{glyphs}} glyphes{{points}}',
            points: ' · {{count}} points sur ce glyphe',
        },
        tables: {
            envelope: 'Enveloppe. Ce n’est pas un troisième format de dessin.',
            quadratic: 'TrueType. Un point de contrôle par courbe.',
            cubic: 'PostScript. Deux poignées par courbe.',
            head: 'Cadratin : {{units}} unités de fonte.',
            hmtx: '« {{glyph}} » : chasse {{advance}} u.e., talus G {{left}}, talus D {{right}}.',
            hmtxUnavailable: 'Aucune métrique horizontale lisible pour ce glyphe.',
            os2: 'Hauteur de capitale et d’x lues dans la table, pas inventées.',
            noFeatures: 'Aucune feature déclarée.',
            noFvar: 'Absente. Ce fichier est une instance, pas une famille variable.',
        },
        variable: {
            opticalSize: 'Taille optique',
            text: '9 · labeur',
            display: '144 · titrage',
        },
        honesty:
            'Fraunces variable, OFL (Undercase Type). L’instance 400 du cours n’a pas de fvar : c’est un autre fichier, statique.',
        next: 'L’aliasing et le hinting, salle 07. L’axe opsz n’est pas un zoom.',
    },
    raster: {
        roomLabel: '07 · Raster',
        title: 'L’écran n’est pas le plomb',
        layerNavigation: 'Couches raster',
        glyphLabel: 'Afficher le glyphe {{glyph}}',
        sizeLabel: 'Corps {{size}} pixels CSS',
        selectionGroups: {
            glyphs: 'Glyphes à rasteriser',
            sizes: 'Corps de rasterisation',
        },
        layers: {
            pixels: {
                title: 'Pixels',
                gloss: 'Aliasing',
                copy: 'Le contour est continu. La dalle est une grille. À 11 px, une lettre est une poignée de carrés. Le gris n’est pas de l’encre : c’est l’antialiasing du navigateur.',
            },
            hinting: {
                title: 'Hinting',
                gloss: 'Hinting',
                copy: 'Le hinting TrueType forçait les fûts sur la grille, pour Windows et le CRT. Core Text n’applique presque plus ces programmes. Ce woff2 n’en embarque pas que l’on puisse lire ici. Le seuil ci-contre n’est pas du hinting : c’est un binaire pédagogique.',
            },
            opsz: {
                title: 'opsz',
                gloss: 'Optical size',
                copy: 'Même corps CSS, autre dessin. opsz 9 à 11 px : un labeur. opsz 144 à 11 px : un titrage trop fin, pas un zoom. L’axe suit la taille si on le laisse faire ; le forcer est une erreur de labeur.',
            },
        },
        labels: {
            browser: 'Navigateur',
            threshold: 'Seuil 45 %',
            stem: 'Fût du n, chasse réelle : {{stem}} px CSS à {{size}} px. Moins de deux pixels : le hinting existait pour ça.',
            honesty:
                'Un carré = un pixel CSS, pas un point de dalle. Le dpr de cet écran est {{dpr}}. Canvas, pas Core Text : c’est le rasteriseur 2D du navigateur.',
            rasterError: 'Raster impossible',
            canvas: '{{char}} à {{size}} pixels CSS{{threshold}}',
            thresholdSuffix: ', seuil',
            bodySize: 'Corps {{size}} px',
            auto: 'opsz auto ({{size}})',
            forced: 'opsz 144 forcé',
        },
        next: 'L’approche et le crénage, salle 08. Ici, on n’a pas encore l’espace entre les lettres : on a l’espace entre les pixels.',
    },
    spacing: {
        roomLabel: '08 · Espacement',
        title: 'Le blanc est du dessin',
        layerNavigation: 'Couches d’espacement',
        layers: {
            approche: {
                title: 'Approche',
                gloss: 'Sidebearings',
                copy: 'L’approche est dans le fichier : talus gauche et droit de chaque lettre. L’interlettrage (letter-spacing) est un ajout uniforme, après coup. Ce n’est pas du crénage.',
            },
            crenage: {
                title: 'Crénage',
                gloss: 'Kerning',
                copy: 'Le crénage n’est pas un tracking. C’est une paire : A puis V, pas toutes les lettres. Ici, la table GPOS kern de ce woff2, lue par fontkit. Pas HarfBuzz, pas le font-kerning CSS du navigateur.',
            },
            interligne: {
                title: 'Interlignage',
                gloss: 'Leading',
                copy: 'L’interlignage n’est pas un padding. C’est la distance entre lignes de base. La métrique du fichier : ascent − descent + lineGap. Un line-height CSS à 1.2 n’est pas cette métrique.',
            },
        },
        controls: {
            customText: 'Texte libre',
            customTextPlaceholder: 'Saisissez un mot ou une courte phrase…',
            tracking: 'Interlettrage {{value}}',
            trackingLabel: 'Interlettrage',
            leading: 'Interlignage {{value}} em',
            leadingLabel: 'Interlignage',
            metric: 'métrique',
            kernOn: 'kern on',
            kernOff: 'kern off',
            noKern: 'pas de kern',
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
        },
        details: {
            glyph: '{{char}} · talus G {{left}} · talus D {{right}} · chasse {{advance}}',
            tracking: 'Interlettrage {{value}} sur chaque paire — pas une table de crénage.',
            pair: 'Paire {{pair}} : {{delta}}. Blanc entre encres {{raw}} sans kern{{kerned}}',
            pairKerned: ', {{gap}} avec.',
            pairNoKern:
                'Pas de table kern dans ce fichier. La paire {{pair}} reste à la chasse hmtx, comme en salle 05.',
            leading:
                'Métrique {{metric}} em · ascent {{ascent}}, descent {{descent}}, lineGap {{lineGap}} / {{units}}. {{collision}}',
            collision: 'Les descendantes croisent les ascendantes : trop serré pour du labeur.',
            honesty:
                'Ligatures coupées pour isoler le crénage. La chasse sans kern, c’était la salle 05. La table kern listée, c’était la salle 06. Ici on l’applique.',
            next: 'La hiérarchie et le rythme, salle 09. Ici, on n’a pas encore l’échelle : on a l’espace entre les lettres et entre les lignes.',
        },
        stages: {
            runAria: 'Approches des glyphes',
            selectGlyph: 'Sélectionner le glyphe {{char}}',
            kernAria: 'Paire avec et sans crénage',
            lines: [
                'Écrire pour être lu, pas pour être vu.',
                'Le blanc entre les lignes n’est pas du vide.',
                'C’est la respiration du labeur.',
            ],
            leading: 'Corps {{size}} px · {{line}} px entre bases{{suffix}}',
            metricSuffix: ' · métrique du fichier',
            cssSuffix: ' · défaut CSS courant',
            tightSuffix: ' · un em, trop juste',
        },
    },
    scale: {
        roomLabel: '09 · Échelle',
        title: 'Un titrage n’est pas un labeur agrandi',
        layerNavigation: 'Couches d’échelle',
        layers: {
            roles: {
                title: 'Rôles',
                gloss: 'Hierarchy',
                copy: 'La hiérarchie n’est pas un zoom. Même face, même graisse, trois rôles : titrage, chapô, labeur. L’approche se resserre en titrage ; l’interlignage s’ouvre en labeur. Deux polices, c’est la salle 10.',
            },
            rapport: {
                title: 'Rapport',
                gloss: 'Ratio',
                copy: 'Les corps sont parents : un rapport, pas trois tailles au hasard. Quinte 1,5 : labeur 12, chapô 18, titrage 27. Ce n’est pas une gamme de fonderie, ni l’axe opsz de la salle 07. C’est un intervalle de compositeur.',
            },
            mesure: {
                title: 'Mesure',
                gloss: 'Measure',
                copy: 'La mesure classique : 45 à 75 signes. L’unité CSS ch est la chasse du zéro, pas une lettre moyenne, pas un espace. Sur une mécane, 66 ch = 66 signes. Sur une garalde, le zéro est plus large que l’œil du labeur.',
            },
        },
        modes: {
            plat: {
                title: 'Plat',
                gloss: 'Flat',
                detail: 'Tout au corps du labeur. Une page sans voix.',
            },
            zoom: {
                title: 'Agrandi',
                gloss: 'Zoomed',
                detail: 'Les tailles suivent le rapport, l’approche et l’interlignage non. C’est un zoom.',
            },
            roles: {
                title: 'Rôles',
                gloss: 'Roles',
                detail: 'Même graisse. Le titrage serre l’approche ; le labeur ouvre l’interlignage.',
            },
        },
        ratios: {
            seconde: { title: 'Seconde', gloss: 'Major second' },
            tierceM: { title: 'Tierce m.', gloss: 'Minor third' },
            tierceMajor: { title: 'Tierce M.', gloss: 'Major third' },
            quarte: { title: 'Quarte', gloss: 'Perfect fourth' },
            quinte: { title: 'Quinte', gloss: 'Perfect fifth' },
            or: { title: 'Nombre d’or', gloss: 'Golden' },
        },
        controls: {
            measure: 'Mesure {{value}} ch',
            measureLabel: 'Mesure en ch',
            modeOptions: 'Mode de hiérarchie',
            ratioOptions: 'Rapport de l’échelle',
            baseOptions: 'Corps de base',
            measureOptions: 'Préréglages de mesure',
        },
        page: {
            title: 'Écrire pour être lu',
            deck: 'Une page a trois voix, pas trois polices. Le titrage n’est pas le labeur agrandi.',
            body: 'On ne compose pas un livre comme on compose un écran. L’œil français attend les capitales accentuées, l’espace fine devant le deux-points, les guillemets typographiques. Un Garamond de labeur n’est pas un Garamond de titrage : la graisse change, l’approche aussi, et l’italique porte encore la plume.',
        },
        details: {
            ratio: '{{title}} · {{gloss}} · {{value}} → {{sizes}}. Labeur × rapport⁰,¹,².',
            measure:
                'Zéro {{zero}} em · œil moyen du labeur {{mean}} em. {{ch}} ch ≈ {{signs}} signes de ce texte. Pour 66 signes, {{for66}} ch.',
            honesty:
                'Une échelle CSS (base × rapportⁿ) n’est pas un corps Didot. Ici, c’est le même fichier, agrandi. Le titrage peut sortir de la mesure ; le labeur, non.',
            next: 'Font pairing, salle 10. Ici, une seule face, trois rôles.',
        },
    },
    pairing: {
        roomLabel: '10 · Appariement',
        title: 'Deux familles, une page',
        layerNavigation: 'Couches d’appariement',
        layers: {
            voix: {
                title: 'Voix',
                gloss: 'Voices',
                copy: 'Le font pairing n’est pas un score. C’est une distribution des voix : qui titre, qui labeur. Une garalde et une linéale se parlent. Deux garaldes se marchent dessus. L’échelle, c’était une seule face.',
            },
            xheight: {
                title: 'Hauteur d’x',
                gloss: 'x-height',
                copy: 'Le même corps CSS ne donne pas la même hauteur d’x. Aligner les x, pas les px. Les chiffres viennent des tables OS/2 de ces woff2, pas d’un œil.',
            },
            pieges: {
                title: 'Pièges',
                gloss: 'Traps',
                copy: 'Trois erreurs de TD. Le même fichier sous deux noms. Deux romains de même couleur. Un Didot de labeur. On ne note pas un font pairing : on le lit.',
            },
        },
        controls: {
            partner: 'Face partenaire',
            substituteAbbr: 'subst.',
            swap: 'Permuter',
            matched: 'x alignés',
            sameSize: 'même corps',
            sizePair: '{{faceA}} à {{sizeA}} px · {{faceB}} à {{sizeB}} px',
        },
        traps: {
            fichier: {
                title: 'Même fichier',
                verdict:
                    'Gill Sans et Frutiger du cours chargent le même Source Sans 3. Deux noms, une fonte. Ce n’est pas un font pairing.',
            },
            cousins: {
                title: 'Même couleur',
                verdict:
                    'Garalde et réale, deux romains de labeur. Ils se marchent sur les serifs. Il manque un contraste de structure.',
            },
            corps: {
                title: 'Didot de labeur',
                verdict:
                    'Didot au corps 11. Les serifs filiformes disparaissent. Un titrage n’est pas un labeur — salle 09, et la notice de la face.',
            },
        },
        page: {
            title: 'Faire cohabiter',
            body: 'On ne compose pas un livre comme on compose un écran. L’œil français attend les capitales accentuées, l’espace fine devant le deux-points, les guillemets typographiques. Deux familles se parlent si l’une titre et l’autre labeur — pas si elles se disputent le même rôle.',
            pairing: '{{title}}{{titleSubstitute}} → {{body}}{{bodySubstitute}}',
        },
        status: {
            loading: 'Lecture des fichiers…',
            fileError: 'Impossible de lire l’un des fichiers de fonte.',
            noGlyph: 'Pas de glyphe n.',
        },
        details: {
            voices: 'Titrage {{title}} ({{titleClass}}) · labeur {{body}} ({{bodyClass}}).{{note}} {{substitute}}',
            localReference:
                'Une référence locale modifie cet exemple. Le verdict du cours portait sur les fontes livrées : comparez maintenant les fichiers effectivement chargés.',
            oneFace: ' Une seule face : c’était la salle 09.',
            sameFile: ' Même fichier sous deux noms.',
            substitute: '{{face}} s’affiche en {{cssFamily}}.',
            xheight:
                '{{faceA}} {{xA}} em · {{faceB}} {{xB}} em. Pour aligner les x, {{faceB}} à {{matched}} px si {{faceA}} est à {{base}} px{{sameFile}}',
            sameFileRatio: '. Même fichier : le rapport est 1.',
            period: '.',
            honesty:
                'Jost n’est pas Futura, Inter n’est pas Helvetica. Gill et Frutiger du cours sont le même fichier. Pas d’algorithme de pairing.',
            next: 'Construire un glyphe, salle 11. Ici, on n’a pas dessiné : on a fait cohabiter.',
            xheightAria: 'n de {{faceA}} et {{faceB}}{{mode}}',
            aligned: ', hauteurs d’x alignées',
            cssSize: ', même corps CSS',
        },
    },
    figmaRoom: {
        roomLabel: '11 · Vers Figma',
        title: 'Par où commencer',
        layerNavigation: 'Couches Figma',
        layers: {
            cadran: {
                title: 'Cadran',
                gloss: 'Em square',
                copy: 'On ne dessine pas a–z d’un coup. Chaque famille a ses lettres de référence — onglet Référence, dans l’ordre. Le frame, c’est la chasse × le corps. Grille UPM, snap to pixel, overshoot en pointillés.',
            },
            calques: {
                title: 'Calques',
                gloss: 'Regular / Bold',
                copy: 'Regular puis Bold, sur les lettres de référence d’abord. Même nombre de points. Le Bold épaissit les astes. Le mot sous le cadran n’est pas Hamburgevons : c’est le mot qui juge cette famille.',
            },
            exporter: {
                title: 'Kit TD',
                gloss: 'Workshop pack',
                copy: 'Kit TD : SEANCE.txt (3 h, ordre de cette famille), checklist, atelier-figma.json. Plugin → Importer le jeu FR. On dessine les lettres de référence d’abord. Puis Exporter atelier.json → salle 12.',
            },
        },
        controls: {
            copied: 'Copié',
            clipboardDenied: 'Presse-papiers refusé',
            copySvg: 'Copier le SVG',
            kit: 'Kit TD',
            charset: 'Jeu FR',
            pack: 'Pack SVG',
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
        },
        metrics: {
            frame: 'Frame',
            grid: 'Grille',
            baseline: 'Base',
            bearings: 'Talus',
            advance: 'chasse',
        },
        details: {
            grid: 'Figma → Layout grid → Grid → {{unit}}. Snap to pixel.',
            topology:
                'Même topologie Regular / Bold, d’abord sur ces lettres-là. Le Bold épaissit les astes, on n’ajoute pas de point.',
            outsideCharset: 'Hors jeu FR.',
            honesty:
                'Le fantôme est le substitut du cours. Figma dessine. Fontra valide et exporte le TTF.',
            next: 'Dessiner les lettres de référence, puis dériver. Italique, salle 14 — après le romain.',
        },
    },
    variableRoom: {
        roomLabel: '13 · Variable',
        title: 'Deux dessins, un axe',
        layerNavigation: 'Couches variable',
        layers: {
            masters: {
                title: 'Masters',
                gloss: 'Masters',
                copy: 'On interpolera d’abord les lettres de référence de la famille. Le Bold est un second master compatible, pas un dessin indépendant : mêmes contours, ordre, types de points et composants correspondants.',
            },
            axe: {
                title: 'Axe',
                gloss: 'Axis',
                copy: 'Le curseur montre l’interpolation. Le mot de preuve change avec la famille. Instance TTF = une graisse figée. La VF, c’est Fontra / fontmake.',
            },
            fontmake: {
                title: 'fontmake',
                gloss: 'Compile',
                copy: 'Zip → Fontra Pak → vérifier que les lettres de référence interpolent → Export TTF. Windows et macOS installent le même fichier.',
            },
        },
        controls: {
            regular: 'Regular 400',
            bold: 'Bold 700',
            instance: 'Instance TTF',
            copied: 'Copié',
            copyFontmake: 'Copier fontmake',
            package: 'UFO + designspace',
            import: 'SVG / atelier.json',
            reset: 'Revenir au n de construction',
            weight: 'Graisse {{value}}',
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
            noMaster: 'Pas de master.',
            unreadable: 'Fichier illisible.',
            fileTooLarge: 'Ce fichier dépasse la limite d’import de {{max}} Mio.',
            incompatibleCount:
                'Pas le même nombre de commandes ({{regular}} / {{bold}}). L’interpolation casse.',
            incompatibleTypes:
                'Les types de points ne correspondent pas. Même topologie sur les deux masters.',
        },
        details: {
            compatible: 'n : {{count}} commandes, compatibles. o : {{o}}{{source}}',
            yes: 'compatibles',
            figmaSource: ' · masters Figma (salle 12).',
            frozen: 'Instance figée à wght {{weight}}. La fonte variable, c’est fontmake sur le designspace.',
            honesty:
                'Si Figma a ajouté des points sur le Bold, Fontra refusera l’axe. On corrige les calques, on réexporte atelier.json.',
            next: 'L’italique n’est pas ce romain penché. Salle 14.',
        },
    },
    spacingWorkshop: {
        roomLabel: '17 · Approche',
        title: 'Le n est l’unité',
        layerNavigation: 'Couches d’approche',
        layers: {
            n: {
                title: 'n',
                gloss: 'Control',
                copy: 'On n’espace pas à l’œil vague. On espace le n. Le blanc entre deux n doit tenir le contrepoinçon du n — un peu moins, pas plus. nnnn est une portée, pas un mot.',
            },
            preuve: {
                title: 'nonon',
                gloss: 'Proof',
                copy: 'nonon est l’épreuve. Aste contre ronde. Si nnnn et oooo tiennent mais nonon raye, le couple n–o est trop ouvert : une droite contre une courbe demande moins de blanc.',
            },
            capitale: {
                title: 'H',
                gloss: 'Caps',
                copy: 'Même méthode, autre corps. H est le n des capitales. HOHO est le nonon. On ne copie pas les talus du n : la capitale a sa propre unité.',
            },
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
        },
        metrics: {
            counter: 'Contre {{char}}',
            left: 'Talus G',
            right: 'Talus D',
            gap: 'Blanc {{pair}}',
            units: 'u',
        },
        calls: {
            tooOpen: 'Trop ouvert — le mot se défait.',
            tooTight: 'Trop serré — le gris noircit.',
            wide: 'Un peu large. On peut serrer.',
            tight: 'Un peu juste. Le contre déborde.',
            holds: 'Le rythme tient.',
            ratio: 'blanc / contre = {{ratio}} — seuil, pas une loi',
            mixed: '{{pair}} est aussi ouvert que {{reference}}. La ronde devrait serrer.',
            monospaced:
                'Chasse fixe. Le n n’est pas une unité : chaque lettre a la même chasse. Ce n’est pas une approche.',
        },
        stage: { aria: 'Rythme d’approche', selectGap: 'Sélectionner le blanc {{pair}}' },
        honesty:
            'Ce n’est pas une formule. Contre = blanc est un départ, pas une loi. Les didones serrent ; les géométriques égalisent. Ici, pas de crénage : l’approche se juge avant la table kern. La salle 08 mesurait les talus ; ici on les dessine.',
        next: 'L’axe optique, salle 18. Ici, on a l’unité du n.',
    },
    optical: {
        roomLabel: '18 · Optique',
        title: 'Ce n’est pas un zoom',
        layerNavigation: 'Couches optique',
        layers: {
            zoom: {
                title: 'Zoom',
                gloss: 'Scale',
                copy: 'Même dessin, autre corps. Le n à 12 px et le n à 72 px sont homothétiques. Agrandir un labeur ne fait pas un titrage.',
            },
            paire: {
                title: 'Paire',
                gloss: 'opsz',
                copy: 'Deux dessins, même corps CSS. opsz 9 a plus de chair, un x plus haut, des contre-formes ouvertes. opsz 144 affine, contraste, serre. Un titrage n’est pas un labeur photographié.',
            },
            approche: {
                title: 'nnnn',
                gloss: 'Spacing',
                copy: 'L’unité du n change avec le corps optique. nnnn à opsz 9 n’a pas les talus de nnnn à opsz 144. On espace chaque master, on n’hérite pas.',
            },
        },
        captions: {
            small: '12 px · même dessin',
            large: '72 px · homothétie, pas un titrage',
            text: 'opsz 9 · labeur, agrandi',
            display: 'opsz 144 · titrage',
            textSpacing: 'opsz 9 · approche de labeur',
            displaySpacing: 'opsz 144 · approche de titrage',
        },
        honesty:
            'Fraunces OFL, axe opsz réel. Ce n’est pas le Garamond du cours. La 06 montrait le curseur ; la 07, le pixel. Ici on juge le dessin. fontkit ne produit pas ces contours : c’est le navigateur qui interpole.',
        next: 'Les réseaux, salle 19. Ici, on a séparé le zoom de l’optique.',
        zoomCode: '<p style="font-size:12px">édition</p>\n<p style="font-size:72px">édition</p>',
        opszCode:
            '<p style="font-size:72px;font-variation-settings:\'opsz\' 9">nnnn</p>\n<p style="font-size:72px;font-variation-settings:\'opsz\' 144">nnnn</p>',
    },
    neural: {
        roomLabel: '19 · Neural',
        title: 'Ce n’est pas un poinçon',
        layerNavigation: 'Couches neural',
        layers: {
            reve: {
                title: 'Rêve',
                gloss: 'Image',
                copy: 'Midjourney dessine une image de lettres, pas une fonte. Zetafonts (Deep Dream, 2022) : on pêche une affiche, on trace l’ADN, on impose un rythme, des talus, un jeu. Le prompt démarre la conversation. Le métier, c’est de systématiser le bruit.',
            },
            glyphe: {
                title: 'Glyphe',
                gloss: 'Outlines',
                copy: 'Mixfont émet des contours. Gothic Gumdrop (TypeDrawers) : 100 % réseau, jeu Latin Google. L’idée tient ; l’approche, les diacritiques, la fréquence spatiale non. La provenance des fontes d’entraînement doit être vérifiée. Dans l’UE, la protection dépend de la contribution humaine et s’apprécie au cas par cas ; une licence suppose des droits que son auteur peut accorder.',
            },
            niv: {
                title: 'NIV',
                gloss: 'Deltas',
                copy: 'NIV (Benedek, Shamir, Fried, 2026) : un Regular statique entre, un TTF variable sort. Pour chaque point, le réseau prédit un déplacement (Δx, Δy) selon wght, wdth, slnt, opsz — appris sur les variables Google Fonts. Ce n’est pas dessiner le Bold. Pas de crénage, pas d’approche, pas de hinting. Arial / Calibri / Times du PDF : hors cours.',
            },
            script: {
                title: 'Script',
                gloss: 'Python',
                copy: 'Counterpunch : l’éditeur est GPLv3, l’assistant hébergé est payant. L’IA n’envoie pas les contours : elle écrit du Python qui tourne sur la machine. On peut faire le même geste avec nos modèles et la doc de l’API — sans leur site. Alpha : pas d’export, contours minimaux. Fontra reste l’atelier.',
            },
        },
        stages: {
            reve: {
                kicker: 'Zetafonts · Deep Dream',
                line: 'pêcher, puis graver',
                note: 'Canovaro trace un logo Midjourney « eighties movie ». La ligature it sort de l’image. Le reste, c’est un jeu, des talus, une voix qui tient un paragraphe.',
            },
            glyphe: {
                kicker: 'Mixfont · Gothic Gumdrop',
                line: 'émettre n’est pas composer',
                note: 'Hudson : le réseau établit une idée, pas la correction optique. La contribution humaine, la provenance et les droits doivent être documentés. Les exigences publiques de Google Fonts portent ici sur la qualité technique, sans obligation générale de déclarer l’IA.',
            },
            niv: {
                kicker: 'arxiv.org/abs/2606.05261',
                line: 'déplacer n’est pas dessiner',
                note: 'Un Regular. Des Δ par point. Un gvar écrit tout seul. La 13 interpole deux dessins que vous tenez. La 18 montre un opsz gravé. NIV statistise le Bold d’après Google Fonts. Critique possible sur votre TTF OFL — pas sur Arial.',
            },
            script: {
                kicker: 'Counterpunch · GPLv3',
                line: 'écrire, pas graver',
                note: 'L’éditeur est libre. L’assistant de leur site passe par un Worker + Stripe. Forker et brancher nos clés : possible, ce n’est pas une case. Coller l’éditeur dans l’atelier : le GPL suivrait. On le laisse dehors.',
            },
        },
        compare: [
            { dt: 'TD · 13', dd: 'Deux masters, mêmes points. Vous interpolez.' },
            { dt: 'NIV', dd: 'Un Regular. Le réseau invente les Δ.' },
            { dt: 'TD · 18', dd: 'opsz dessiné : labeur contre titrage.' },
            { dt: 'NIV', dd: 'opsz statistique, appris sur Google Fonts.' },
            { dt: 'Hors sujet', dd: 'Crénage, talus globaux, hinting, GPOS.' },
        ],
        captions: {
            regular: '400 · le Regular. NIV n’a que ça.',
            bold: '700 · un second dessin, ou un Δ inventé. Ce n’est pas la même chose.',
        },
        sources: {
            nivPaper: 'NIV — article de recherche',
            nivDemo: 'NIV — démonstration',
            deepDream: 'Zetafonts — Deep Dream',
            typeDrawers: 'TypeDrawers — Gothic Gumdrop',
            counterpunch: 'Counterpunch — code source',
        },
        honesty:
            'Quatre familles, quatre limites. Une image n’est pas un glyphe. Un glyphe émis n’est pas une famille. Un axe prédit n’est pas deux masters. Un script n’est pas un poinçon. On n’embarque pas NIV. On n’intègre pas Counterpunch.',
        next: 'La salle 20 suit le texte avant la fonte. Ici, on a nommé ce que le réseau ne fait pas.',
        html: {
            reve: '<!-- une image n’est pas une fonte -->\n<img src="affiche.png" alt="lettres rêvées">',
            glyphe: '<!-- UE : évaluer la contribution humaine au cas par cas -->\n<!-- vérifier droits, provenance et licence avant diffusion -->',
            niv: '<p style="font-weight:400">édition</p>\n<p style="font-variation-settings:\'wght\' 700">édition</p>\n<!-- NIV n’a que la première ligne. Il invente la seconde. -->',
            script: '# le fichier ne quitte pas la machine\nglyph.left_bearing += 50\n# Cursor, Claude, un modèle local : même geste\n# Fontra + fontTools, pas leur relais Stripe',
        },
    },
    italic: {
        roomLabel: '14 · Italique',
        title: 'Une autre écriture',
        selectionGroups: { glyphs: 'Glyphes de référence' },
        glyphLabel: 'Étape {{step}} : glyphe {{glyph}}',
        layerNavigation: 'Couches italique',
        layers: {
            paire: {
                title: 'Paire',
                gloss: 'Roman / italic',
                copy: 'L’italique n’est pas le romain penché. Griffo grave pour Alde une écriture cursive à côté du romain en 1501. On compare le même caractère : construction, chasse, sorties.',
            },
            penche: {
                title: 'Penché',
                gloss: 'Slanted roman',
                copy: 'Un cisaillement (skew) du romain, ce n’est pas une italique. Le a, le f, le e changent de dessin. Si les deux silhouettes se superposent, on a un oblique — parfois honnête (Futura, Courier), souvent un mensonge.',
            },
            reference: {
                title: 'Référence',
                gloss: 'Start',
                copy: 'On dessine l’italique après le romain, dans cet ordre. Mêmes règles : Regular puis Bold, mêmes points. Le mot juge la coupe, pas Hamburgevons.',
            },
        },
        kinds: {
            chancery: 'Italique (chancellerie)',
            oblique: 'Oblique (romain penché)',
            none: 'Pas d’italique dans le fichier',
        },
        status: {
            loading: 'Lecture du fichier…',
            fileError: 'Impossible de lire le fichier de fonte.',
            noGlyph: 'Pas de glyphe « {{char}} » dans ce fichier.',
        },
        details: {
            chancerySlant: 'Rouge : romain cisaillé à 12°. Noir : italique du fichier.',
            localStyle: 'Style italique attribué au fichier local · construction à examiner',
            localReference:
                'Référence locale : les observations historiques du cours concernent les fontes livrées. Vérifiez la construction dans le fichier déposé ; son attribution au style italique ne prouve pas qu’il s’agit d’une vraie italique.',
            obliqueSlant:
                'Ici, le fichier « italic » est déjà un oblique. Le cisaillement et le fichier se ressemblent — c’est honnête pour cette famille.',
            noItalic: 'Pas de woff2 italique. On ne dessine pas un faux penché.',
            roman: 'romain',
            italic: 'italique',
            honesty:
                'Le fichier italique est le substitut, quand il existe. Une égyptienne d’affiche peut n’avoir aucune italique : on ne l’invente pas.',
            next: 'Composer une page française avec le TTF, salle 15.',
        },
        entries: {
            garamond: {
                why: [
                    'Souvent une autre construction (une histoire).',
                    'Œil et sortie de plume.',
                    'Descendante — le romain n’en a pas.',
                    'Binoculaire ou simple, mais autre dessin.',
                ],
                wordNote: 'f, e, r : entrées et sorties de plume, pas un Garamond penché.',
                honesty:
                    'EB Garamond italic suit le spécimen. Ce n’est pas l’italique Adobe Garamond.',
            },
            jenson: {
                why: [
                    'Barre encore proche de la chancellerie.',
                    'Autre a que le romain vénitien.',
                    'La hampe qui descend.',
                    'Départ et arrivée, pas un n incliné.',
                ],
                wordNote: 'Griffo grave pour Alde une italique destinée aux petits formats, 1501.',
                honesty: 'Cormorant italic est display. Ce n’est pas l’italique de Griffo.',
            },
            baskerville: {
                why: [
                    'Souvent une autre construction (une histoire).',
                    'Œil et sortie de plume.',
                    'Descendante — le romain n’en a pas.',
                    'Binoculaire ou simple, mais autre dessin.',
                ],
                wordNote: 'V, g, e : l’italique de Baskerville, plus droite que Garamond.',
                honesty: 'Libre Baskerville italic est plus large que Monotype.',
            },
            times: {
                why: [
                    'Italique de labeur, compacte.',
                    'Descendante courte, chasse de journal.',
                    'Œil étroit.',
                    'Rythme serré.',
                ],
                wordNote: 'Même mot qu’en romain : on juge le changement de dessin.',
                honesty: 'Source Serif italic n’a pas la chasse de Times.',
            },
            didot: {
                why: [
                    'Plus cursive que le romain impérial.',
                    'Filet et descendante.',
                    'Contraste didone, autre construction.',
                    'Queue : le titrage italique.',
                ],
                wordNote: 'O, d, a : filets. Titrage, pas labeur.',
                honesty: 'Bodoni Moda italic est un Bodoni d’écran, pas un Didot parisien.',
            },
            slab: {
                why: [
                    'L’égyptienne d’affiche n’avait pas d’italique.',
                    'On ne penche pas une tablette pour inventer une écriture.',
                    'Trois tablettes. Un oblique serait un mensonge.',
                    'Ronde d’enseigne.',
                ],
                wordNote: 'Pas d’italique dans le fichier. L’affiche crie en romain.',
                honesty:
                    'Roboto Slab n’embarque pas d’italique. On ne fabrique pas un faux penché.',
            },
            franklin: {
                why: [
                    'Le g grotesque, juste incliné.',
                    'Rarement une autre construction.',
                    'Aste cisaillée, pas une entrée de plume.',
                    'Jambe encore XIXe, penchée.',
                ],
                wordNote:
                    'Les premières grotesques livraient un oblique. Une italique vraie vient plus tard.',
                honesty: 'Libre Franklin italic n’est pas Franklin Gothic italic.',
            },
            futura: {
                why: [
                    'Le cercle reste un cercle — ou un ovale penché.',
                    'Géométrique. Rarement une chancellerie.',
                    'Arche inclinée, pas une entrée de plume.',
                    'Triangle. Un oblique, pas une italique Alde.',
                ],
                wordNote:
                    'Jost « italic » est un oblique. Renner a fini par graver une vraie italique — ce n’est pas ce fichier.',
                honesty: 'Jost italic ≠ Futura italic (Neufville).',
            },
            helvetica: {
                why: [
                    'Inter a une italique ; Helvetica a longtemps eu un oblique.',
                    'Terminaisons encore horizontales, juste inclinées.',
                    'La jambe courbe, penchée — toujours une néo-grotesque.',
                    'Tube incliné.',
                ],
                wordNote: 'Haas a d’abord livré un oblique. Une italique vraie vient plus tard.',
                honesty: 'Inter italic n’est pas Helvetica italic.',
            },
            gill: {
                why: [
                    'Humaniste, entrée de plume.',
                    'Binoculaire italique — Gill s’y juge.',
                    'Descendante.',
                    'Jambe encore calligraphiée.',
                ],
                wordNote:
                    'Gill Sans est proche de Johnston, mais Johnston est le caractère du métro londonien.',
                honesty: 'Source Sans italic sert les deux humanistes du cours. Ce n’est pas Gill.',
            },
            frutiger: {
                why: [
                    'Ouverture : même programme qu’en romain.',
                    'Lisible en mouvement, même penchée.',
                    'Aste claire.',
                    'Doit encore se distinguer du I.',
                ],
                wordNote:
                    'Un aéroport a besoin d’une italique lisible, pas d’une chancellerie de luxe.',
                honesty: 'Source Sans italic n’est pas Frutiger italic.',
            },
            courier: {
                why: [
                    'Même chasse, juste inclinée.',
                    'Serifs de machine, cisaillés.',
                    'Toujours un cran.',
                    'Pas une descendante de chancellerie.',
                ],
                wordNote: 'Le chariot n’écrit pas en chancellerie. C’est un romain penché.',
                honesty: 'Courier Prime italic est un oblique à chasse fixe.',
            },
            fraunces: {
                why: [
                    'Wonky italic : encore plus display.',
                    'Binoculaire exubérant.',
                    'Descendante.',
                    'Pour caler les talus.',
                ],
                wordNote: 'Volant italique. Pas un romain cisaillé.',
                honesty: 'Fraunces italic est dans le fichier. opsz change aussi l’italique.',
            },
        },
    },
    proof: {
        roomLabel: '15 · Épreuve',
        title: 'Composer pour être lu',
        layerNavigation: 'Couches épreuve',
        layers: {
            page: {
                title: 'Page',
                gloss: 'Proof',
                copy: 'Une épreuve, ce n’est pas un spécimen. Titre, chapô, labeur : une page française. Si le TTF vient de Fontra ou du brouillon, c’est leur fonte. Sinon, c’est le substitut — et on le dit.',
            },
            convention: {
                title: 'Convention',
                gloss: 'French',
                copy: 'Le clavier américain n’est pas une convention d’édition. À gauche, le fautif. À droite, le juste. L’espace fine, les guillemets, les capitales accentuées : ce n’est pas du style, c’est la langue.',
            },
            manques: {
                title: 'Manques',
                gloss: 'Missing',
                copy: 'On dresse la liste des signes que la page exige. Un glyphe absent tombe sur .notdef ou sur le substitut. Dessiner n et o ne suffit pas à composer « L’édition ».',
            },
        },
        sources: { cours: 'Cours', brouillon: 'Brouillon', fichier: 'TTF Fontra' },
        controls: { dropTtf: 'Déposer un TTF', html: 'HTML' },
        status: {
            fontStored: '{{name}} est conservé dans ce projet sur cet appareil.',
            fontMemory: '{{name}} reste en mémoire pour cette session seulement.',
            fontTooLarge: 'Cette fonte dépasse la limite d’import de {{max}} Mio.',
            fontUnreadable: 'Cette fonte est illisible. Le fichier précédent a été conservé.',
        },
        labels: {
            faulty: 'Fautif',
            correct: 'Juste',
            present: 'présent',
            absent: 'absent',
            missing: 'Absents : {{chars}}',
        },
        pages: {
            correct: {
                title: 'L’édition n’est pas l’éditing',
                deck: 'À Paris, on compose encore avec des capitales accentuées : É, À, Î. Les guillemets ne viennent pas du clavier américain.',
                body: 'On écrit : « Ce n’est pas un hasard : l’œil attend l’espace fine. » Les années 1972–2026 ; le prix : 1 234,56 €. L’œuvre d’un typographe — ce n’est pas l’œuvre d’un logiciel… L’élève qui n’a gravé que n, o, H, a verra ici des .notdef. C’est l’épreuve.',
                signature: 'Épreuve TD · Master édition contemporaine',
            },
            faulty: {
                title: "L'edition n'est pas l'editing",
                deck: 'A Paris, on compose encore avec des capitales accentuees: E, A, I. Les "guillemets" viennent du clavier americain.',
                body: "On ecrit: \"Ce n'est pas un hasard: l'oeil attend l'espace fine.\" Les annees 1972-2026; le prix: 1234.56 €. L'oeuvre d'un typographe - ce n'est pas l'oeuvre d'un logiciel... L'eleve qui n'a grave que n, o, H, a verra ici des .notdef. C'est l'epreuve.",
                signature: 'Epreuve TD · Master edition contemporaine',
            },
        },
        conventions: {
            guillemets: {
                title: 'Guillemets',
                gloss: 'Guillemets',
                body: 'Chevrons français, espace fine à l’intérieur. Pas " " ni “ ”.',
            },
            fine: {
                title: 'Espace fine',
                gloss: 'Thin space',
                body: 'IN : insécable (U+00A0) avant : ; fine (U+202F) avant ; ! ? et dans « ». Maison numérique : fine partout. Salle 16.',
            },
            apostrophe: {
                title: 'Apostrophe',
                gloss: 'Quote',
                body: 'Typographique (’). L’apostrophe droite du clavier est une machine à écrire.',
            },
            dashes: {
                title: 'Tirets',
                gloss: 'Dashes',
                body: 'Cadratin — pour l’incise. Demi-cadratin – pour les plages (1972–2026). Le trait d’union n’est ni l’un ni l’autre.',
            },
            caps: {
                title: 'Capitales',
                gloss: 'Caps',
                body: 'On accentue les capitales. ÉDITION, pas EDITION. L’Imprimerie nationale n’a jamais dit le contraire.',
            },
            ellipsis: {
                title: 'Suspension',
                gloss: 'Ellipsis',
                body: 'Un glyphe …, pas trois points. Œ œ : une lettre, pas o+e.',
            },
        },
        details: {
            course: 'Substitut du cours. Déposer le TTF Fontra pour juger leur fonte.',
            draft: 'Brouillon atelier : {{glyphs}}. Pas de GPOS.',
            empty: 'vide',
            file: 'Fichier déposé. C’est l’export à installer, si c’est bien le TTF Fontra.',
            missingCount: '{{count}} signes absents de cette coupe.',
            complete: 'La page est couverte. Encore faut-il qu’elle se tienne.',
            honesty:
                'Le TTF compilé ici n’a pas de GPOS. L’export Fontra, si on le dépose, est la fonte à juger. Le chapô en italique n’existe que sur le substitut du cours.',
            next: 'Nommer les blancs : insécable, fine insécable, guillemets. Salle 16.',
        },
    },
    specimen: {
        customText: 'Mon texte de spécimen',
        customTextPlaceholder: 'Saisissez un titre, une phrase ou un mot-test…',
        customTextHint:
            'Ce texte est enregistré dans le projet actif et remplace le titre et la cascade de corps.',
        judgmentPhrases: 'Phrases de jugement',
        frenchDiacritics: 'Français · diacritiques',
        waterfall: 'Cascade',
        bodyText: 'Labeur',
        note: 'Note',
        testWordLabel: 'Mot-test typographique · non lexical',
        testWordBody:
            'Hamburgevons rassemble droites, rondes, diagonales et courbes pour juger rapidement le dessin et l’espacement d’une fonte.',
        samples: {
            hamburge: 'Mot-test',
            hamburgevons: 'Mot-test',
            handgloves: 'Mot-test anglais',
            whisky: 'Pangramme',
            voix: 'Accents',
            noel: 'Pangramme accentué',
            bachez: 'Pangramme',
            jack: 'Pangramme',
            fox: 'Pangramme anglais',
            sphinx: 'Pangramme anglais',
            box: 'Pangramme anglais',
            diacritics: 'Diacritiques',
            guillemets: 'Ponctuation française',
            figures: 'Chiffres',
            'body-fr': 'Labeur français',
        },
    },
    fonte: {
        roomLabel: '12 · Fonte',
        title: 'Du SVG à la fonte',
        layerNavigation: 'Couches fonte',
        layers: {
            importer: {
                title: 'Importer',
                gloss: 'Import',
                copy: 'On importe d’abord les lettres de référence de la famille (onglet Référence). atelier.json ou un SVG. Les calques _guides et le fantôme sont ignorés. Regular ici ; Bold en salle 13.',
            },
            ufo: {
                title: 'UFO',
                gloss: 'Source',
                copy: 'Le zip est un paquet Fontra : UFO + designspace. Glisser Atelier.designspace sur Fontra Pak (macOS / Windows). Fontra recharge si le dossier change.',
            },
            compile: {
                title: 'Compiler',
                gloss: 'TTF',
                copy: 'Aperçu TTF ici (quelques glyphes). La fonte à installer, c’est l’export Fontra Pak → TTF, lisible sur Windows et macOS. OTF aussi. WOFF2, c’est le web.',
            },
        },
        controls: {
            open: 'Ouvrir SVG / atelier.json',
            construct: 'Construction du TD',
            remove: 'Retirer {{char}}',
            fontraPackage: 'Paquet Fontra',
            downloadUfo: 'Télécharger le UFO',
            downloadTtf: 'Télécharger le TTF',
        },
        status: {
            emptyFigma:
                'C’est le jeu vide (atelier-figma.json). Dessiner dans Figma, puis exporter atelier.json.',
            unreadableFile: 'Fichier illisible.',
            fileTooLarge: 'Ce fichier dépasse la limite d’import de {{max}} Mio.',
            noGlyph: 'Pas encore de glyphe. atelier.json, SVG, ou construction du TD.',
            reading: 'Lecture du fichier…',
            pasteSvg: 'Collez un SVG Figma.',
            imported: 'Glyphe « {{char}} » importé, {{count}} commandes.',
            constructed: 'Glyphe « {{char}} » : construction du TD, pas un dessin Figma.',
            dropHint:
                'Déposez atelier.json, ou un SVG. Le cadran du cours reste en fantôme tant que rien n’est importé.',
            saved: 'Sauvegardé localement',
            memory: 'Mémoire seulement — exportez le projet avant de quitter.',
            recovered:
                'Brouillon local illisible — un projet vide a été ouvert. Exportez-le après vos prochaines modifications.',
            projectFaceMismatch:
                'Cette sauvegarde appartient à la face « {{face}} ». Ouvrez cette face avant de l’importer.',
            outlineError: 'Impossible de lire le fichier de fonte pour {{face}}.',
            svgUnreadable: 'SVG illisible.',
            svgTooLarge: 'Ce SVG dépasse la limite de 2 Mo.',
            svgTooComplex: 'Ce SVG contient trop de tracés ou de commandes.',
            strokeIgnored: 'Un trait sans aplat a été ignoré. Le glyphe se dessine en aplats.',
            ghostIgnored:
                'C’est le fantôme du cadran, pas votre dessin. Dessinez par-dessus dans Figma, puis collez le calque du n.',
            noFilledContour:
                'Aucun contour rempli. Exportez le calque du glyphe, pas seulement les guides.',
            workspaceFull:
                'Limite de {{max}} projets atteinte. Supprimez-en un avant d’en créer ou d’en importer un autre.',
        },
        project: {
            managerTitle: 'Espace de travail',
            activeProject: 'Projet actif',
            familyName: 'Nom du projet / de la famille',
            untitled: 'Sans titre',
            create: 'Nouveau projet',
            defaultName: 'Projet {{count}}',
            duplicate: 'Dupliquer',
            copyName: '{{name}} — copie',
            delete: 'Supprimer',
            deleteConfirm:
                'Supprimer définitivement le projet « {{name}} » et son fichier de fonte local ?',
            download: 'Exporter le projet JSON',
            clearConfirm: 'Vider les glyphes Regular et Bold de ce projet ?',
            milestoneLabel: 'Nom du jalon',
            milestonePlaceholder: 'Ex. avant correction des courbes',
            saveMilestone: 'Créer le jalon',
            defaultMilestone: 'Jalon du {{date}}',
            history: 'Historique',
            noMilestones: 'Aucun jalon pour ce projet.',
            restore: 'Restaurer',
            restoreConfirm:
                'Restaurer « {{name}} » ? L’état actuel sera conservé dans un jalon automatique.',
            beforeRestore: 'Avant restauration',
            capacity:
                'Limite de {{max}} projets atteinte. Supprimez-en un avant d’en créer un autre.',
        },
        aside: {
            pipeline: 'atelier.json → Fontra → TTF',
            copyCommand: 'Copier fontmake -u',
            copied: 'Copié',
            clear: 'Vider',
            honesty:
                'Figma dessine sur la grille. Fontra valide l’interpolation, puis exporte le TTF.',
            next: 'Axe wght, salle 13. Italique, salle 14 — après le romain.',
        },
        proof: {
            missing: 'Lettres absentes → .notdef. Ce TTF n’est qu’un aperçu.',
        },
        ufo: {
            commandCount: 'glyph name="n" · {{count}} cmd · chasse {{advance}}',
            noN: 'Pas encore de n.',
        },
        orders: {
            garamond: {
                why: [
                    'Aste et épaule : le rythme du romain.',
                    'Axe encore oblique, overshoot du contrepoinçon.',
                    'Le a garalde — pas un a de grotesque.',
                    'Barre, œil : c’est là que Garamond se reconnaît.',
                ],
                derive: 'h u m depuis n. b d p q depuis o. Puis g binoculaire, Q à queue.',
                wordNote: 'œ, e, f, b : l’œil garalde et les fusions de fût.',
            },
            jenson: {
                why: [
                    'Barre oblique — la signature de l’humane.',
                    'Aste encore proche de la plume.',
                    'Axe incliné, peu de contraste.',
                    'Le a vénitien, pas encore garalde.',
                ],
                derive: 'h u depuis n. b d depuis o. Le g vient après l’e.',
                wordNote:
                    'V, e, n, i : Jenson à Venise en 1470, distinct de l’italique aldine de Griffo.',
            },
            baskerville: {
                why: [
                    'Aste plus verticale qu’une garalde.',
                    'Contraste qui monte, overshoot net.',
                    'Capitale : serifs encore un peu irrationnels.',
                    'La queue — Baskerville s’y montre.',
                ],
                derive: 'O depuis o. I depuis H. Puis g, J.',
                wordNote: 'Il a imprimé Virgile. V, g, e : contraste et queue.',
            },
            times: {
                why: [
                    'Aste étroite : économie de papier.',
                    'Ronde comprimée, pas un cercle.',
                    'Le a de labeur, compact.',
                    'Traverse courte, chasse serrée.',
                ],
                derive: 'h u m depuis n. Puis f, r — les étroits.',
                wordNote: 't, a, i, l : une réale de journal, pas un Garamond.',
            },
            didot: {
                why: [
                    'Contraste extrême : gras vertical, filet horizontal.',
                    'Serifs filiformes. Si ça casse au Bold, on a trop aminci.',
                    'Aste et épaule au régime didone.',
                    'Queue impériale — le titrage avant le labeur.',
                ],
                derive: 'O depuis o. I depuis H. Éviter le corps 9.',
                wordNote: 'O, d, a, q : filets et queues. Titrage, pas labeur.',
            },
            slab: {
                why: [
                    'Tablettes d’abord : l’égyptienne est une capitale d’affiche.',
                    'Même tablette en minuscule, aste industrielle.',
                    'Trois tablettes, chasse d’affiche.',
                    'Ronde à empattements — pas un o de livre.',
                ],
                derive: 'I L T depuis H. m depuis n. Puis les chiffres d’enseigne.',
                wordNote: 'W, E, S, T : tablettes en collision. C’est de l’affiche.',
            },
            franklin: {
                why: [
                    'Encore maladroit — c’est ça, une grotesque.',
                    'Aste irrégulière, pas le tube d’Helvetica.',
                    'Jambe plus droite que Haas. XIXe, pas 1957.',
                    'Deux étages, plus ouvert qu’un a néo.',
                ],
                derive: 'h u m depuis n. G ensuite. On n’égalise pas : l’irrégularité est le style.',
                wordNote: 'F, R, N, K : Benton 1902, pas Miedinger 1957.',
            },
            futura: {
                why: [
                    'Le cercle. Tout le reste s’y mesure.',
                    'Aste + arche : géométrie, pas plume.',
                    'Renner a corrigé le a trop conceptuel. On le tient.',
                    'Triangle. Futura se juge en capitales.',
                ],
                derive: 'b d p q = o + aste. O = o. M W depuis A.',
                wordNote: 'S, E, L, N : Lune, NASA, capitales. Pas de ductus.',
            },
            helvetica: {
                why: [
                    'Terminaisons horizontales, rythme régulier.',
                    'Ronde fermée, presque un tube.',
                    'a fermé — c’est Helvetica, pas Frutiger.',
                    'Jambe courbe. Le R trahit une néo-grotesque.',
                ],
                derive: 'h u m depuis n. G, s ensuite (ouvertures étroites).',
                wordNote: 'G, R, S, K : Haas, pas Akzidenz. Neutralité contestable.',
            },
            gill: {
                why: [
                    'Aste humaniste, pas un tube.',
                    'Jambe calligraphiée — Gill avant Frutiger.',
                    'Binoculaire. Si on le rate, ce n’est plus Gill.',
                    'a ouvert, cousin de la plume.',
                ],
                derive: 'o après n. Q depuis O. Puis le J.',
                wordNote:
                    'H, U, M, A, n : Gill Sans, proche de Johnston sans être le caractère du métro.',
            },
            frutiger: {
                why: [
                    'Ouverture large — anti-Helvetica.',
                    'Aste claire, lisible en mouvement.',
                    'Doit se distinguer du I et du 1.',
                    'Capitale bâton. Si l = I, Roissy est illisible.',
                ],
                derive: 'o, e (ouvertures). Puis 1 et l ensemble.',
                wordNote: 'R, o, i, s, y : un aéroport, pas une affiche suisse.',
            },
            courier: {
                why: [
                    'La plus étroite. La chasse fixe se voit ici.',
                    'Aste + serifs de machine.',
                    'La plus large forcée dans le même cran.',
                    'Capitale : même chasse que i. Collision assumée.',
                ],
                derive: 'Rien à crénier. Tous les glyphes = chasse de n.',
                wordNote: 'T, E, L, Y : chariot d’un cran. Pas de crénage.',
            },
            fraunces: {
                why: [
                    'Wonky oldstyle : le a mène l’axe optique.',
                    'Binoculaire exubérant — display, pas labeur.',
                    'Aste encore réelle, pour caler les talus.',
                    'Queue. Fraunces se juge au titrage.',
                ],
                derive: 'o pour l’overshoot. Puis opsz : le même n, plus gras en petit.',
                wordNote: 'F, L, O, U, C, E : volant, pas Hamburgevons.',
            },
        },
    },
    composition: {
        roomLabel: '16 · Composition',
        title: 'Ce qui ne se coupe pas',
        layerNavigation: 'Couches composition',
        selectionGroups: {
            spaces: 'Types d’espaces',
            quotes: 'Styles de guillemets',
            languages: 'Conventions linguistiques',
            houses: 'Conventions de maison',
            rules: 'Règles de composition',
        },
        layers: {
            noms: {
                title: 'Noms',
                gloss: 'Spaces',
                copy: 'Trois blancs, trois noms. L’espace mot justifie et coupe. L’insécable a la même chasse, mais tient. La fine insécable est plus étroite, et tient aussi. U+2009, la fine sécable, n’a rien à faire avant un point d’exclamation.',
            },
            guillemets: {
                title: 'Guillemets',
                gloss: 'Quotes',
                copy: '« L’édition » n’est pas “editing” ni "editing". Les chevrons portent une fine à l’intérieur. Une citation anglaise dans un texte français peut prendre les courbes — ce n’est pas la voix du livre.',
            },
            regles: {
                title: 'Règles',
                gloss: 'Rules',
                copy: 'Deux maisons. L’Imprimerie nationale : insécable pleine avant le deux-points, fine avant ; ! ? et dans « ». La maison numérique : fine partout. On choisit, on ne mélange pas dans la même page.',
            },
            langues: {
                title: 'Langues',
                gloss: 'Languages',
                copy: 'Cinq voix, la même phrase. Les barres montrent où il y a un blanc — et lequel. L’espagnol colle ¿ ¡. L’allemand ouvre en bas. L’italien garde les caporali mais perd la fine. L’anglais ne met rien. Seul le français tient des blancs avant la ponctuation.',
            },
        },
        spaces: {
            mot: {
                title: 'Espace mot',
                gloss: 'Word space',
                wrap: 'Sécable',
                body: 'C’est l’espace qui justifie. Le navigateur, InDesign, le plomb : elle peut passer à la ligne. On ne la met pas avant : ; ! ?',
            },
            insec: {
                title: 'Espace insécable',
                gloss: 'No-break',
                wrap: 'Insécable',
                body: 'Même chasse que l’espace mot, mais elle ne coupe pas. Imprimerie nationale : avant le deux-points.',
            },
            fine: {
                title: 'Fine insécable',
                gloss: 'Narrow no-break',
                wrap: 'Insécable',
                body: 'Plus étroite, ne coupe pas. Avant ; ! ? et dans « ». &nnbsp; n’est pas portable : on écrit &#8239;. Beaucoup de fontes n’ont pas le glyphe.',
            },
            fineSecable: {
                title: 'Fine sécable',
                gloss: 'Thin space',
                wrap: 'Sécable',
                body: 'Une fine qui peut passer à la ligne. Ce n’est pas la ponctuation française. On ne l’emploie pas avant : ; ! ?',
            },
        },
        quotes: {
            fr: {
                title: 'Chevrons',
                gloss: 'Guillemets',
                body: 'Guillemets français. Fine insécable après « et avant ». Ce n’est pas un chevron mathématique.',
            },
            en: {
                title: 'Anglais',
                gloss: 'English',
                body: 'Doubles courbes. Usage anglais, ou citation dans une citation française (parfois). Pas la voix première d’un livre français.',
            },
            machine: {
                title: 'Machine',
                gloss: 'Dumb quotes',
                body: 'Apostrophes droites du clavier. Une machine à écrire, pas une édition.',
            },
        },
        houses: {
            in: 'Imprimerie nationale',
            numerique: 'Maison numérique',
        },
        rules: {
            colon: {
                title: 'Deux-points',
                gloss: 'Colon',
                note: 'L’IN met une insécable pleine. Beaucoup de maisons numériques mettent une fine. Les deux sont insécables.',
            },
            semi: {
                title: 'Point-virgule',
                gloss: 'Semicolon',
                note: 'Fine insécable. Pas d’espace mot, pas rien.',
            },
            excl: {
                title: 'Exclamation',
                gloss: 'Exclamation',
                note: 'Fine insécable. « Non ! » ne se coupe pas.',
            },
            quest: {
                title: 'Interrogation',
                gloss: 'Question',
                note: 'Fine insécable. Même sort que le point d’exclamation.',
            },
            guillemets: {
                title: 'Guillemets',
                gloss: 'Guillemets',
                note: 'Fine après « et avant ». Le texte intérieur justifie ; les fines tiennent les chevrons.',
            },
            mille: {
                title: 'Milliers',
                gloss: 'Thousands',
                note: 'Fine (ou insécable) entre les classes en composition française. Le point s’emploie notamment en allemand, pas en anglais.',
            },
            percent: {
                title: 'Pour cent',
                gloss: 'Percent',
                note: 'Fine avant %. 50 % ne se coupe pas.',
            },
            numero: {
                title: 'Numéro',
                gloss: 'No.',
                note: 'n° 12 : fine dans n° si on décompose, insécable avant le chiffre.',
            },
        },
        languages: {
            fr: {
                title: 'Français',
                gloss: 'French',
                punct: 'Insécable avant : · fine avant ; ! ? et dans les chevrons',
                body: 'Chevrons pointant vers l’extérieur, fines à l’intérieur. Le deux-points tient (IN). Le ‹ › sert à la citation dans la citation. Œ n’est pas o+e.',
            },
            en: {
                title: 'Anglais',
                gloss: 'English',
                punct: 'Rien avant : ; ! ? · virgule des milliers, point des décimales',
                body: 'Courbes 66-99. Pas d’espace avant la ponctuation haute. Tiret cadratin collé—comme ceci. Ce n’est pas « editing ».',
            },
            es: {
                title: 'Espagnol',
                gloss: 'Spanish',
                punct: '¿ et ¡ collés au mot · « » sans fine · rien avant : ?',
                body: 'La RAE colle ¿ ¡ au mot : ¿Qué? Pas d’espace. Les chevrons, en Espagne, n’ont pas la fine française. En Amérique, on voit souvent “ ”.',
            },
            it: {
                title: 'Italien',
                gloss: 'Italian',
                punct: 'Rien avant : ; ! ? · caporali sans fine · l’apostrophe soude',
                body: 'Caporali « » sans fine intérieure — les mêmes chevrons, pas le même blanc. Rien avant la ponctuation : l’espace à la française a existé au plomb, l’usage moderne l’a abandonnée. L’apostrophe soude l’article : l’aquila, un’ora.',
            },
            de: {
                title: 'Allemand',
                gloss: 'German',
                punct: 'Rien avant : ; ! ? · point des milliers · ß',
                body: 'Guillemets bas-haut „Text“ en allemand d’Allemagne. En Suisse, «Text» selon les directives fédérales ; certaines maisons emploient d’autres conventions. Pas d’espace avant la ponctuation.',
            },
        },
        status: {
            missingGlyph: '{{char}} pas dans le fichier',
            allPresent: 'Tous ces signes sont dans le fichier.',
            absent: 'pas dans le fichier',
            wordSpace: 'espace',
        },
        honesty:
            'Ce n’est pas l’approche de la salle 08. Ici, le blanc est un caractère Unicode, pas un talus. Les barres sont sous les vrais glyphes : un copier-coller emporte U+0020, U+00A0, U+202F, U+2009. Beaucoup de woff2 n’ont pas U+202F, ni „, ni ¿ : le navigateur substitue, ce n’est pas le glyphe gravé. UTF-8 porte les lettres. Les entités portent les blancs et les guillemets. &nnbsp; n’est pas portable : on écrit &#8239;.',
        next: 'L’approche dessinée, salle 17. Ici, on a nommé les blancs de la langue.',
    },
    shaping: {
        roomLabel: '20 · Shaping',
        title: 'Le texte n’est pas encore un glyphe',
        inputTitle: 'Changer la chaîne, observer les unités',
        inputLabel: 'Texte à inspecter',
        inputHelp:
            '120 code points maximum. Les résultats se recalculent sans modifier le texte copié.',
        samplesLabel: 'Corpus de démonstration',
        samples: {
            nfc: 'Accent NFC / NFD',
            ligature: 'Ligature latine',
            arabic: 'Arabe',
            devanagari: 'Devanagari',
            bidi: 'Latin + arabe',
            emoji: 'Emoji + ZWJ',
        },
        status: '{{codePoints}} code points, {{graphemes}} graphèmes, {{runs}} runs.',
        empty: 'Aucun texte à analyser.',
        steps: {
            codePoints: {
                title: 'Code points',
                note: 'Chaque valeur U+… est une unité Unicode. Un caractère perçu peut en contenir plusieurs.',
            },
            normalization: {
                title: 'Normalisation',
                note: 'NFC compose quand une forme canonique existe ; NFD décompose. L’apparence peut rester identique.',
            },
            graphemes: {
                title: 'Graphèmes',
                note: 'Intl.Segmenter approche les unités que le curseur et la suppression doivent traiter ensemble selon UAX #29.',
            },
            runs: {
                title: 'Runs de script',
                note: 'Cette détection montre seulement des changements de script et une direction forte indicative ; ce n’est pas UAX #9.',
            },
            shaping: {
                title: 'Glyphes et positions',
                note: 'Pour les corpus balisés, une trace de référence expose le buffer final de HarfBuzz. Le rendu de la face sélectionnée reste celui du navigateur.',
            },
        },
        trace: {
            title: 'Trace HarfBuzz de référence',
            summary:
                'hb-shape {{version}} · {{family}} {{packageVersion}} ({{license}}) · {{direction}} · {{script}} · {{language}}',
            clusterNote:
                'Cluster = indice du caractère Unicode source. Avance et décalage = x / y en unités de la police. Plusieurs glyphes peuvent partager un cluster ; un glyphe peut couvrir plusieurs caractères.',
            tableCaption: 'Buffer de glyphes produit par HarfBuzz',
            cluster: 'Cluster',
            advance: 'Avance x / y',
            offset: 'Décalage x / y',
            unavailable:
                'Pas de trace figée pour ce texte libre. Choisissez Accent, Ligature, Arabe ou Devanagari pour comparer un résultat reproductible.',
            browserTitle: 'Rendu du navigateur',
            browserNote:
                'La ligne ci-dessous utilise {{family}}. Elle peut donc différer de la trace, générée avec une police OFL fixe.',
        },
        scripts: {
            latin: 'Latin',
            arabic: 'Arabe',
            hebrew: 'Hébreu',
            devanagari: 'Devanagari',
            han: 'Han',
            hiragana: 'Hiragana',
            katakana: 'Katakana',
            common: 'Commun / indéterminé',
        },
        aside: {
            title: 'Ce que cette trace prouve',
            body: 'Elle sépare la chaîne, ses formes normalisées, les graphèmes et des runs indicatifs avant de montrer le rendu final de la face sélectionnée.',
            honesty:
                'Les buffers ont été générés hors ligne avec hb-shape {{version}} puis figés et testés. HarfBuzz n’est pas exécuté dans le navigateur ; les lookups GSUB/GPOS intermédiaires ne sont pas encore exposés. Une direction RTL indicative n’est pas le résultat de l’algorithme bidi.',
            segmentation: 'Segmentation active',
            intl: 'Intl.Segmenter · graphème',
            fallback: 'Repli par code point · moins précis',
            nextTitle: 'Étape suivante',
            next: 'Mesurer un moteur HarfBuzz WASM chargé à la demande, ajouter la trace des lookups et traiter le bidi mixte selon UAX #9.',
        },
    },
    interfaceLab: {
        roomLabel: '21 · Interface',
        title: 'La typographie passe l’épreuve du produit',
        controlsTitle: 'Matrice d’épreuve',
        previewNavigation: 'Navigation de la maquette produit',
        previewCurrentPage: 'Vue d’ensemble',
        metricsLabel: 'Indicateurs principaux',
        viewport: {
            label: 'Largeur',
            phone: 'Mobile',
            tablet: 'Tablette',
            desktop: 'Bureau',
        },
        content: {
            label: 'Contenu',
            standard: 'Courant',
            long: 'Long',
            rtl: 'Arabe RTL',
        },
        density: {
            label: 'Densité',
            comfortable: 'Confort',
            compact: 'Compact',
        },
        state: {
            label: 'État',
            ready: 'Normal',
            empty: 'Vide',
            error: 'Erreur',
        },
        textScale: 'Taille du texte',
        textScaleLabel: 'Agrandissement du texte de la maquette',
        spacingStress:
            'Appliquer le test d’espacement WCAG : interligne 1,5 ; paragraphe 2 em ; lettres 0,12 em ; mots 0,16 em.',
        diagnostics: {
            title: 'Lecture de l’épreuve',
            viewport: 'Largeur maximale',
            renderedWidth: 'Largeur rendue',
            body: 'Corps courant',
            direction: 'Direction',
            spacing: 'Espacement WCAG',
            active: 'Actif',
            inactive: 'Inactif',
            rtlFallback:
                '{{family}} est étudiée ici comme face latine : l’arabe est rendu par une fonte de repli du système. Aucun tracking latin ne lui est imposé.',
            densityWarning:
                'Compact + grand texte crée une tension utile : vérifiez d’abord les cibles, la lecture et le reflow avant de préserver la densité.',
            honesty:
                'Ce banc modifie les corps CSS dans un cadre plafonné par la largeur choisie et l’espace disponible. Les colonnes suivent sa largeur rendue. Il ne remplace ni le zoom navigateur, ni un lecteur d’écran, ni un audit de contraste.',
            next: 'À conserver : une capture par rupture, le réglage exact et la catégorie du défaut — fonte, composition, contenu ou composant.',
        },
        webfont: {
            title: 'Chargement Web',
            displayLabel: 'font-display',
            recipeLabel: 'Recette',
            display: {
                block: 'block',
                swap: 'swap',
                fallback: 'fallback',
                optional: 'optional',
            },
            recipe: {
                'static-regular': '1 coupe',
                'static-family': '3 coupes',
                variable: 'Variable',
            },
            bytes: 'Octets',
            requests: 'Requêtes',
            foit: 'FOIT',
            fout: 'FOUT',
            shift: 'Écart de chasse',
            present: 'oui',
            absent: 'non',
            unlimited: 'illimité',
            blockPeriod: 'Période block',
            swapPeriod: 'Période swap',
            kindStatic: 'Statique, sous-ensemble latin',
            kindVariable: 'Variable latin-full — plus lourde ici que 3 coupes statiques',
            probeFallback: 'Repli',
            probeLoaded: 'Cible',
            honesty:
                'Les octets sont ceux des fichiers OFL du dépôt, pas une mesure réseau. L’écart de chasse est un proxy de CLS, pas un score Lighthouse. Les fontes du cours sont déjà chargées en swap.',
        },
        product: {
            submitted: 'Invitation préparée.',
            itemHeader: 'Atelier',
            ownerHeader: 'Responsable',
            statusHeader: 'État',
            emptyTitle: 'Aucun atelier à afficher',
            emptyBody: 'Le prochain atelier apparaîtra ici dès sa publication.',
            error: 'Saisissez une adresse complète, par exemple nom@domaine.fr.',
            rtlCommon: {
                navigation: 'التنقل في معاينة المنتج',
                currentPage: 'نظرة عامة',
                metrics: 'المؤشرات الرئيسية',
                submitted: 'تم إعداد الدعوة.',
                itemHeader: 'الورشة',
                ownerHeader: 'المسؤول',
                statusHeader: 'الحالة',
                emptyTitle: 'لا توجد ورش لعرضها',
                emptyBody: 'ستظهر الورشة التالية هنا عند نشرها.',
                error: 'أدخل عنوانًا كاملًا، مثل name@example.com.',
            },
            standard: {
                brand: 'Atelier Nadir',
                eyebrow: 'Saison · septembre — décembre',
                title: 'Suivre les inscriptions sans perdre le fil.',
                intro: 'Une vue de travail pour répartir les places, inviter une personne et vérifier ce qui demande une décision.',
                heroLabel: 'Inscriptions confirmées',
                heroValue: '184',
                heroContext: '+18 % sur les 30 derniers jours',
                secondaryLabel: 'Capacité publiée',
                secondaryValue: '184 / 240 places',
                formTitle: 'Inviter une personne',
                fieldLabel: 'Adresse e-mail',
                fieldHint: 'Une invitation unique sera préparée avant envoi.',
                placeholder: 'nom@domaine.fr',
                submit: 'Préparer l’invitation',
                tableTitle: 'Ateliers à surveiller',
                tableCaption: 'Liste des ateliers, responsables et états',
                rows: {
                    1: { item: 'Introduction à la lettre', owner: 'Mina', status: 'Complet' },
                    2: { item: 'Fonte variable', owner: 'Samir', status: '18 places' },
                    3: { item: 'Épreuve éditoriale', owner: 'Lou', status: 'À revoir' },
                },
            },
            long: {
                brand: 'Programme interdisciplinaire de transmission typographique',
                eyebrow: 'Cycle public · inscriptions ouvertes jusqu’au 30 septembre',
                title: 'Coordonner un programme dont les intitulés, les consignes et les personnes dépassent les cas idéaux.',
                intro: 'Cette variante force les retours à la ligne et les hauteurs imprévues afin de révéler les composants construits autour d’un contenu artificiellement court.',
                heroLabel: 'Participantes et participants confirmés après validation',
                heroValue: '1 284',
                heroContext: '+118 confirmations depuis la dernière réunion de coordination',
                secondaryLabel: 'Capacité répartie sur l’ensemble des sites partenaires',
                secondaryValue: '1 284 / 1 640 places disponibles',
                formTitle: 'Inviter une personne extérieure au programme',
                fieldLabel: 'Adresse électronique professionnelle ou personnelle',
                fieldHint:
                    'La personne recevra un récapitulatif détaillé avant de confirmer sa participation.',
                placeholder: 'prenom.nom@organisation-exemple.fr',
                submit: 'Préparer et vérifier l’invitation',
                tableTitle: 'Ateliers nécessitant une attention particulière',
                tableCaption: 'Liste longue des ateliers, responsables et états',
                rows: {
                    1: {
                        item: 'Introduction historique aux formes imprimées et à leurs usages contemporains',
                        owner: 'Mina Ben Youssef',
                        status: 'Liste d’attente',
                    },
                    2: {
                        item: 'Prototypage d’une famille variable multiscript avec axes documentés',
                        owner: 'Samir Okafor',
                        status: '118 places',
                    },
                    3: {
                        item: 'Épreuve éditoriale multilingue pour supports imprimés et interfaces',
                        owner: 'Lou Martin-Rodriguez',
                        status: 'Décision requise',
                    },
                },
            },
            rtl: {
                brand: 'مشغل نادر',
                eyebrow: 'الموسم · سبتمبر — ديسمبر',
                title: 'متابعة التسجيلات من دون فقدان السياق.',
                intro: 'واجهة عمل لتوزيع المقاعد ودعوة مشارك ومراجعة العناصر التي تحتاج إلى قرار.',
                heroLabel: 'التسجيلات المؤكدة',
                heroValue: '١٨٤',
                heroContext: 'زيادة ١٨٪ خلال الثلاثين يومًا الماضية',
                secondaryLabel: 'السعة المنشورة',
                secondaryValue: '١٨٤ / ٢٤٠ مقعدًا',
                formTitle: 'دعوة مشارك',
                fieldLabel: 'البريد الإلكتروني',
                fieldHint: 'سيتم إعداد دعوة واحدة قبل الإرسال.',
                placeholder: 'name@example.com',
                submit: 'إعداد الدعوة',
                tableTitle: 'ورش تحتاج إلى متابعة',
                tableCaption: 'قائمة الورش والمسؤولين والحالات',
                rows: {
                    1: { item: 'مقدمة في أشكال الحروف', owner: 'مينا', status: 'مكتمل' },
                    2: { item: 'الخطوط المتغيرة', owner: 'سمير', status: '١٨ مقعدًا' },
                    3: { item: 'اختبار النشر', owner: 'لو', status: 'للمراجعة' },
                },
            },
        },
    },
} as const;
