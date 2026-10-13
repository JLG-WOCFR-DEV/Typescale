import { historyAtlasExtensionFr } from './history-atlas-extension';

export const historyAtlasFr = {
    open: 'Atlas historique',
    close: 'Fermer l’atlas',
    title: 'Des noms, des dessins, des histoires',
    intro: 'Des dossiers pour relier personnes, procédés et usages. Chaque date renvoie à une source. Le contour, s’il existe, vient du spécimen du dossier, pas d’un autre import.',
    select: 'Famille à étudier',
    pilot: 'Dossier sourcé · validation pédagogique à compléter',
    timeline: 'Repères dans le temps',
    sources: 'Bibliographie du dossier',
    consulted: 'Consulté le {{date}}',
    kinds: {
        context: 'Contexte',
        creation: 'Création et publication',
        development: 'Dessin et révision',
        diffusion: 'Diffusion',
        research: 'Recherche historique',
        digital: 'Projet numérique',
    },
    sections: {
        context: 'Le problème de départ',
        people: 'Personnes et rôles',
        production: 'Le procédé transforme le dessin',
        uses: 'Un usage documenté',
        versions: 'Reprises et fichier disponible',
        myth: 'Une idée à nuancer',
    },
    observe: 'Observer le fichier de l’atelier',
    glyph: 'Caractère à observer',
    rendered: 'Famille réellement chargée : {{family}}',
    sampleLimit:
        'Contour ajusté au cadre, sans échelle comparative. Ce fichier numérique est un objet d’étude distinct du caractère historique.',
    local: 'Une référence locale remplace le fichier habituel. Son nom ne suffit pas à authentifier une édition historique ; les sources du dossier décrivent la famille, pas cet import.',
    bundled:
        'Contour d’un fichier embarqué propre au dossier, pas d’un import d’une autre référence.',
    unavailable:
        'Aucun fichier de cette famille n’est embarqué. Un contour d’une autre référence n’est pas affiché à sa place.',
    loading: 'Lecture du contour…',
    error: 'Le contour de cette fonte n’est pas disponible.',
    missing: 'Ce fichier ne contient pas le caractère choisi.',
    sourceLabel: 'Source',
    dossiers: {
        ...historyAtlasExtensionFr,
        fraunces: {
            name: 'Fraunces',
            subtitle: 'Une création contemporaine, plusieurs dimensions de dessin',
            timeline: {
                first: 'Google Fonts commande un caractère de titrage à Undercase Type.',
                second: 'Damien Correll contribue aux retours de Google sur le dessin.',
                third: 'Année du copyright affiché sur le spécimen officiel ; ce repère ne date pas chaque fichier distribué.',
            },
            sections: {
                context:
                    'La commande cherche un titrage expressif utilisant les possibilités des fontes variables, avec des références à Windsor, Souvenir et Cooper.',
                people: 'Phaedra Charles et Flavia Zimbardi dessinent Fraunces ; Ethan Cohen et Andy Clymer contribuent au projet. Alphabet réalise le mastering.',
                production:
                    'Quatre axes structurent le projet : graisse, taille optique, douceur et WONK. Leur effet dépasse un simple changement de graisse.',
                uses: 'Le spécimen interactif présente titres et paragraphes, avec et sans adaptation optique. C’est une démonstration des auteurs, pas une étude indépendante de lecture.',
                versions:
                    'Le fichier Fraunces fourni par défaut dans cet aperçu est statique. Les capacités du projet variable ne doivent pas lui être attribuées automatiquement ; un import local peut changer ce fichier.',
                myth: 'Une fonte variable peut avoir une voix expressive. Interpolation et géométrie régulière ne sont pas synonymes.',
            },
            observation:
                'Décrivez les terminales et le contraste de ce contour. Pour étudier une variation, comparez ensuite des instances identifiées du spécimen officiel.',
        },
        garamond: {
            name: 'Garamond',
            subtitle: 'Une filiation plutôt qu’une origine unique',
            timeline: {
                first: 'Des romains proches du style ensuite appelé Garamond apparaissent chez Robert Estienne.',
                second: 'Conrad Berner diffuse un spécimen destiné aux imprimeurs.',
                third: 'Beatrice Warde publie une étude distinguant notamment les filiations Garamont et Jannon.',
            },
            sections: {
                context:
                    'Le romain français se transforme dans le milieu humaniste du XVIe siècle. Le style nommé Garamond précède la carrière de Claude Garamont : plusieurs acteurs participent à cette évolution.',
                people: 'Garamont grave des romains ; Granjon fournit des italiques présentes dans le spécimen Berner. Warde intervient plus tard comme historienne, sous le pseudonyme Paul Beaujon.',
                production:
                    'Des poinçons et des fontes circulent entre ateliers. Le spécimen de 1592 associe des romains nommés Garamond et des italiques attribuées à Granjon.',
                uses: 'L’édition de 1530 des Orationes partitiones de Cicéron par Robert Estienne est un témoin cité par le ministère de la Culture pour étudier l’émergence de ce style.',
                versions:
                    'Le projet EB Garamond de Georg Duffner prend le spécimen Berner de 1592 comme modèle. Un projet numérique implique des choix de dessin, de caractères et de fonctions ; son nom n’identifie pas à lui seul chaque version de fichier.',
                myth: 'Tous les Garamond ne descendent pas du même modèle. L’étude de Warde distingue des reprises issues de Garamont et d’autres liées à Jean Jannon : comparer les noms ne suffit pas.',
            },
            observation:
                'Sur a et e, décrivez la contreforme, la terminale et l’ouverture. Notez ce que montre ce contour ; évitez d’en déduire la forme exacte d’un poinçon ancien.',
        },
        helvetica: {
            name: 'Helvetica',
            subtitle: 'Du métal à des familles numériques différentes',
            timeline: {
                first: 'Eduard Hoffmann commande une nouvelle grotesque à Max Miedinger.',
                second: 'Le dessin paraît sous le nom Neue Haas Grotesk.',
                third: 'Monotype commence le projet Helvetica Now ; cette date marque le début du travail, pas sa sortie.',
            },
            sections: {
                context:
                    'La fonderie Haas cherche une réponse commerciale à une grotesque concurrente. Le nom Helvetica arrive après Neue Haas Grotesk, lors de sa diffusion par Stempel.',
                people: 'Miedinger dessine ; Hoffmann, directeur de Haas, oriente la commande. Le nom d’une seule personne ne résume pas le travail d’une fonderie.',
                production:
                    'Le passage de la composition manuelle aux matrices Linotype entraîne des adaptations de largeur et d’espacement. Les versions photographiques et numériques prolongent ces transformations.',
                uses: 'Monotype décrit la présence d’Helvetica dans le métro new-yorkais et les identités d’entreprise. Ces usages documentent une diffusion ; ils ne garantissent pas qu’elle convient à tout contenu.',
                versions:
                    'Helvetica Now distingue Micro, Text et Display. Inter, affiché ici par défaut, est un autre projet de Rasmus Andersson, commencé en 2016 : ce substitut pédagogique n’est pas une numérisation d’Helvetica.',
                myth: 'La neutralité n’est pas une absence d’histoire. La diffusion massive d’Helvetica et ses associations culturelles modifient la manière dont elle est perçue ; ce jugement dépend du contexte.',
            },
            observation:
                'Observez a, g et R dans le fichier chargé. Comparez ensuite avec un spécimen historique lié dans les sources : toute différence appartient d’abord à ces deux objets précis.',
        },
        futura: {
            name: 'Futura',
            subtitle: 'La géométrie comme projet, pas comme recette mécanique',
            timeline: {
                first: 'Début de la période de dessin indiquée par le spécimen Bauer.',
                second: 'Bauersche Giesserei publie Futura de Paul Renner.',
                third: 'Bauer date de 1998 la numérisation Neufville Digital présentée dans son catalogue.',
            },
            sections: {
                context:
                    'Futura appartient à la recherche de formes modernes de l’entre-deux-guerres. Le projet associe proportions classiques et pensée géométrique, dans le contexte éditorial et industriel de Bauer.',
                people: 'Paul Renner est le dessinateur. Le récit de Jost souligne aussi le rôle de Heinrich Jost dans la réalisation du projet chez Bauer.',
                production:
                    'Le caractère publié pour le plomb en 1927 et la version numérique de 1998 constituent deux étapes de production distinctes.',
                uses: 'Le spécimen Futura ND de Bauer montre plusieurs graisses, styles condensés et textes suivis. C’est un document de présentation commerciale, à distinguer d’une preuve indépendante de lisibilité.',
                versions:
                    'Jost* revendique l’esprit de Futura plutôt que son dessin exact. Son auteur décrit notamment une hauteur d’x plus grande et des capitales rééquilibrées. Le fichier Jost de l’atelier doit donc être nommé comme tel.',
                myth: 'Un a différent dans Jost ne démontre pas une erreur de Futura. Jost propose notamment une variante stylistique du a : son activation dépend du fichier et de ses fonctions disponibles.',
            },
            observation:
                'Sur a, e et R, comparez cercle apparent, contreforme et raccords. Formulez une description du contour réellement présent, puis séparez-la de votre interprétation de la géométrie.',
        },
        bodoni: {
            name: 'Bodoni',
            subtitle: 'Un atelier à Parme, distinct de Didot et du fichier moderne',
            timeline: {
                first: 'Février 1768 : le Museo Bodoniano date l’appel à Parme pour diriger la Stamperia ducale. Sa traduction anglaise mélange ailleurs cette année avec Rome ; ce n’est pas retenu comme fait.',
                second: '1788 date le premier Manuale tipografico : cent romains, cinquante italiques, vingt-huit grecs, d’après le musée.',
                third: '1818 : Margherita Dall’Aglio publie le Manuale posthume en deux volumes. Musée et Library of Congress documentent l’objet.',
            },
            sections: {
                context:
                    'À Parme, Bodoni grave, fond et imprime. Le musée relie les formes aux manuels, au papier et à la page, pas à un dessin isolé.',
                people: 'Giambattista dirige ; Giuseppe, son frère, est nommé à la fonderie. En 1791 il épouse Margherita Dall’Aglio, qui continue l’atelier après 1813.',
                production:
                    'Stamperia royale, environ vingt ouvriers ; atelier privé de 1791, au plus douze. Poinçon, fonte et presse restent des métiers distincts.',
                uses: 'Le Manuale de 1788 montre des alphabets ; celui de 1818 rassemble, selon le musée, romains, capitales, grecs, orientaux et fleurons. Spécimens d’atelier, pas règle de titrage.',
                versions:
                    'Bodoni Moda, observé ici, est le projet d’Owen Earl. Il est chargé hors du slot Didot : ni Manuale de 1818, ni Didot numérisée.',
                myth: 'Didones proches n’égalent pas les noms. Un import Didot ne devient pas ce contour ; 1768 ne date pas le départ pour Rome.',
            },
            observation:
                'Dans Bodoni Moda, observez contraste, empattements filiformes et ouverture de c, sans les attribuer aux poinçons de 1788 ou 1818.',
        },
        univers: {
            name: 'Univers',
            subtitle: 'Une famille conçue comme un système, sans fichier commercial ici',
            timeline: {
                first: '1954 : Deberny & Peignot veut une linéale pour la Lumitype. Frutiger propose un alphabet nouveau plutôt que d’adapter Futura.',
                second: '1957 date la publication par Deberny & Peignot, selon Linotype et Ulrich.',
                third: '1997 : Frutiger et Linotype achèvent Univers Next, 59 graisses plus 4 machine à écrire — projet distinct de 1957.',
            },
            sections: {
                context:
                    'La commande vise un sans-serif de texte pour la photocomposition. Ulrich note le refus d’une géométrie de type Futura.',
                people: 'Adrian Frutiger dessine ; Charles Peignot dirige. Ulrich attribue le diagramme à Rémy Peignot, une version simplifiée à Bruno Pfäffli.',
                production:
                    '21 graisses prévues dès le départ, numéro à deux chiffres : épaisseur, puis largeur et pente (impair = romain, pair = oblique). 55 = romain régulier. Convention de production, pas slogan.',
                uses: 'Ulrich date un diagramme de 1957 dans Typographische Monatsblätter no 5. Le spécimen de 1964 s’en sert pour situer les graisses.',
                versions:
                    'Haas acquiert Deberny & Peignot en 1972, puis Stempel/Linotype en 1985/1989. Le paquet actuel de 27 styles n’est pas le compte de 1957. Aucun fichier Univers n’est embarqué.',
                myth: 'Univers n’est ni Frutiger de Roissy ni Source Sans 3. Un contour Gill/Frutiger ne le devient pas ; « presque tout usage » reste un catalogue.',
            },
            observation:
                'Aucun contour n’est affiché. Comparez un spécimen de fonderie identifié, pas le Source Sans 3 du cours.',
        },
        kare: {
            name: 'Chicago',
            subtitle: 'Fonte bitmap d’écran, pas une icône',
            timeline: {
                first: '1983 : Kare chez Apple.',
                second: '1984 : Chicago, d’abord Elefont, capitales de neuf pixels.',
                third: 'Croquis 1982–1983 au MoMA (n° 113.2015.5) : grille, pas fichier.',
            },
            sections: {
                context: 'Écran monochrome. Dessin sur papier quadrillé.',
                people: 'Kare dessine. Chicago vient d’Elefont.',
                production: 'Traits H/V/45°. Icône 32×32. Autre budget pour la lettre.',
                uses: 'Menus Mac, puis iPod.',
                versions: 'Un TrueType tardif n’est pas 1984.',
                myth: 'Une icône MoMA n’est pas Chicago.',
            },
            observation: 'Aucun contour. Comparez les croquis, pas une linéale.',
        },
        twombly: {
            name: 'Trajan',
            subtitle: 'Lecture d’inscription, pas « la capitale romaine »',
            timeline: {
                first: '1988 : Twombly à Adobe Originals.',
                second: '1989 : Trajan. Adobe : colonne Trajane, pinceau puis gravure.',
                third: '1994 : prix Peignot (première femme, notice Adobe).',
            },
            sections: {
                context: 'Adobe Originals (1989). Trajan est conçu pour les titres.',
                people: 'Twombly dessine 1989. Slimbach ajoute plus tard grec et graisses.',
                production: 'Capitales d’après la pierre. Pas de bas de casse monumentale.',
                uses: 'Affiches et livres selon Adobe.',
                versions: 'Trajan Pro n’est pas 1989.',
                myth: 'Ni « le » capitalis, ni Adobe Garamond.',
            },
            observation: 'Aucun contour. Comparez le spécimen Adobe ou la colonne.',
        },
        noto: {
            name: 'Noto',
            subtitle: 'Collection par écritures, pas une fonte unique',
            timeline: {
                first: 'Google date Noto de 2012. Nom : tofu, glyphe absent.',
                second: '2017 : Beazley Designs of the Year (blog Google).',
                third: '23 novembre 2020 : sources par écriture. Page lue : 205 familles.',
            },
            sections: {
                context: 'Unicode exige plusieurs fichiers.',
                people: 'Google Fonts, Monotype, Adobe. Matteson pour le latin.',
                production:
                    'Une écriture, un dépôt. CJK = Source Han. Un latin ne porte pas le han.',
                uses: 'Blog 2020 : cherokee sur téléphone. Un usage, pas toutes les langues.',
                versions: '205 familles : chiffre de la page lue. Source Sans 3 n’est pas Noto.',
                myth: '« Tous les systèmes d’écriture » n’est pas un contour.',
            },
            observation: 'Aucun contour. Un latin du cours ne valide pas Noto.',
        },
    },
};
