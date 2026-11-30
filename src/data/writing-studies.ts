import type { EraId } from './writing';

interface Reading {
    tool: string;
    focus: string;
    action: string;
    check: string;
}
interface Study {
    source: string;
    url: string;
    fr: Reading;
    en: Reading;
}

/** Original reading prompts. Source links lead to the reference object or its institutional record. */
export const WRITING_STUDIES: Record<EraId, Study> = {
    pierre: {
        source: 'Roma Capitale · Colonna Traiana, 113',
        url: 'https://www.turismoroma.it/en/node/1021',
        fr: {
            tool: 'La dédicace de la colonne Trajane est gravée dans le marbre. Une incision en V attrape la lumière et donne un bord net au trait.',
            focus: 'Dans LVMEN, suis les diagonales du V et compare la largeur du M à celle du E. Les lettres partagent des alignements horizontaux tout en occupant des largeurs différentes.',
            action: 'Trace deux lignes. Inscris un V et un M entre elles. Garde la même hauteur, puis élargis le M pour que ses deux blancs intérieurs respirent.',
            check: 'Les sommets et les pieds touchent les deux guides. Sur le M, chaque blanc intérieur garde une forme triangulaire bien distincte.',
        },
        en: {
            tool: 'The dedication on Trajan’s Column is cut in marble. A V-shaped incision catches the light and gives the stroke a crisp edge.',
            focus: 'In LVMEN, follow the V diagonals and compare the widths of M and E. The letters share horizontal alignments while taking up different widths.',
            action: 'Draw two guidelines and inscribe a V and an M between them. Keep the height fixed, then widen the M to open its two inner spaces.',
            check: 'The tops and feet meet the guidelines. On the M, both inner gaps retain distinct triangular shapes.',
        },
    },
    onciale: {
        source: 'Corpus Christi College, Cambridge · MS 286, VI',
        url: 'https://www.corpus.cam.ac.uk/parker-library/collections/ms-286-augustine-gospels',
        fr: {
            tool: 'Les Évangiles de saint Augustin conservent une écriture onciale du VIᵉ siècle. Le bec large donne des épaisseurs différentes quand la main tourne autour d’une panse.',
            focus: 'Observe le M arrondi et le E en arc dans notre étude. Les panses se distinguent à l’intérieur d’un corps commun de lettres majuscules.',
            action: 'Dessine un E en ouvrant sa courbe à droite. Ajoute une traverse puis masque provisoirement la traverse avec le doigt. Quel autre signe devient possible ?',
            check: 'Le E présente une ouverture côté droit et une traverse bien visible. Masquer la traverse rapproche la forme du C.',
        },
        en: {
            tool: 'The sixth-century Augustine Gospels preserve an uncial book hand. A broad nib makes different stroke widths as the hand turns around a bowl.',
            focus: 'Look at the rounded M and the curved E in our study. Their bowls distinguish the letters within a largely majuscule body.',
            action: 'Draw a curved E with its opening on the right. Add its crossbar, then cover the crossbar with your finger. What other reading becomes possible?',
            check: 'The E opens on the right and has a clearly visible crossbar. Covering the crossbar makes the form look closer to C.',
        },
    },
    caroline: {
        source: 'BnF · Bible de Maurdramne, Corbie, 772–781',
        url: 'https://classes.bnf.fr/classes/pages/pdf/carolingiens2.pdf',
        fr: {
            tool: 'Avec une plume sur parchemin, le copiste répète des gestes courts. Dans la minuscule caroline, un corps de lettre régulier accueille des formes différenciées.',
            focus: 'Dans la ligne « minimum », repère les épaules arrondies du m et l’espace laissé entre ses fûts. Ces blancs aident à compter les trois jambes du m.',
            action: 'Copie mi puis ni. Garde la même hauteur d’x et change seulement le nombre de jambes. Vérifie si un lecteur retrouve les deux groupes.',
            check: 'Dans mi, tu comptes trois fûts pour le m puis un pour le i. Dans ni, tu en comptes deux puis un. Les épaules arrondies relient les fûts de la même lettre.',
        },
        en: {
            tool: 'A scribe working with a pen on parchment repeats short movements. Carolingian minuscule fits distinct forms into a regular lowercase body.',
            focus: 'In the line “minimum”, find the rounded shoulders of m and the space between its stems. These spaces help you count its three stems.',
            action: 'Copy mi and then ni. Keep the x-height and vary only the number of stems. Ask whether a reader can distinguish the two groups.',
            check: 'Count three stems for m then one for i in mi. Count two then one in ni. Rounded shoulders connect stems within a letter.',
        },
    },
    gothique: {
        source: 'Library of Congress · Biblia latina, Mainz, 1455',
        url: 'https://www.loc.gov/exhibits/bibles/interactives/gutenberg/text.html',
        fr: {
            tool: 'La textura manuscrite installe un rythme de traits verticaux à la plume. En 1455, le caractère métallique de Gutenberg en reprend les formes pour une Bible imprimée.',
            focus: 'Observe les départs obliques et les blancs étroits entre les jambages de « minimum ». Sur une ligne entière, la répétition produit une bande de gris dense.',
            action: 'Dessine trois jambages, puis deux. Donne à chaque départ la même coupe oblique et ferme les épaules. Compare le rythme obtenu à celui de la caroline.',
            check: 'Les cinq départs forment une série de coupes obliques au même niveau. Les raccords du m et du n se brisent en angle et les blancs restent étroits.',
        },
        en: {
            tool: 'Manuscript textura builds a rhythm of vertical pen strokes. In 1455 Gutenberg’s metal type took up its forms for a printed Bible.',
            focus: 'Observe the angled entries and the narrow spaces between the strokes of “minimum”. Repetition across a line creates a dense band of colour.',
            action: 'Draw three upright strokes, then two. Give each the same angled entry and close the shoulders. Compare the rhythm with the Carolingian example.',
            check: 'All five entry strokes form a row of sloping cuts at the same level. The joins in m and n form angles and their gaps stay narrow.',
        },
    },
    humaniste: {
        source: 'Columbia University Libraries · Eusebius, Jenson, 1470',
        url: 'https://online-exhibitions.library.columbia.edu/exhibits/show/type_to_print/item/7607',
        fr: {
            tool: 'Un caractère de plomb imprime à chaque passage la même forme encrée. Le romain vénitien de Nicolas Jenson traduit des formes issues de la main humaniste.',
            focus: 'Sur la page de 1470, agrandis le e et le o. La barre inclinée du e et l’axe des pleins du o donnent deux indices de la main derrière le caractère.',
            action: 'Dessine un o, marque ses deux parties les plus épaisses et relie-les. Cherche la même orientation sur trois o de la page source.',
            check: 'Les zones épaisses se répondent de part et d’autre du o. Les trois occurrences imprimées présentent la même répartition des pleins et des déliés.',
        },
        en: {
            tool: 'A piece of metal type repeatedly prints the same inked form. Nicolas Jenson’s Venetian roman translates forms from the humanist hand.',
            focus: 'On the 1470 page, enlarge e and o. The sloping e crossbar and the stress of the o offer two clues to the hand behind the type.',
            action: 'Draw an o, mark its two thickest points and join them. Look for the same orientation in three other letters o on the reference page.',
            check: 'The two thick regions face one another across the o. Each printed example has the same distribution of thick and thin strokes.',
        },
    },
    romain: {
        source: 'EB Garamond · Spécimen Egenolff–Berner, 1592',
        url: 'https://googlefonts.github.io/ebgaramond-specimen/',
        fr: {
            tool: 'Le graveur taille un poinçon d’acier. Son empreinte dans une matrice permet de fondre plusieurs caractères portant le même dessin.',
            focus: 'Compare l’épaule et le fût du n, puis les empattements de deux lettres dans le spécimen de 1592. La répétition donne à la ligne son unité.',
            action: 'Compose « minimum » deux fois. Élargis seulement les approches dans la seconde ligne et observe comment le rythme change malgré un contour identique.',
            check: 'Les deux lignes gardent exactement les mêmes contreformes. Seuls les blancs entre les lettres s’élargissent, et la seconde ligne occupe davantage de place.',
        },
        en: {
            tool: 'The punchcutter cuts a steel punch. Its impression in a matrix allows many individual pieces of type to carry one design.',
            focus: 'Study the shoulder and stem of n, then compare serifs on two letters in the 1592 specimen. Repetition gives the line its unity.',
            action: 'Set “minimum” twice. Increase only the spacing in the second line and see how the rhythm changes even though the outlines match.',
            check: 'Both lines keep exactly the same counters. Only the gaps between characters grow, making the second line take up more space.',
        },
    },
};
