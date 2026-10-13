export const pageCourseFr = {
    title: 'Lire une page',
    label: '22 · Maquette',
    intro: 'Une page se lit aussi avant les mots. Sa densité, ses blancs et ses repères préparent le trajet du regard. Observons le même texte sous plusieurs compositions.',
    contents: 'Dans ce chapitre',
    returnContents: 'Retour au sommaire',
    back: 'Revenir au cours',
    optional:
        'Le cours se suffit à lui-même. L’atelier reste disponible pour essayer ses propres réglages.',
    workshop: 'Ouvrir l’atelier de maquette',
    paragraph: 'Lire le cours sur le paragraphe',
    book: 'Explorer l’anatomie du livre',
    source: 'Pour approfondir : Jost Hochuli, Le détail en typographie, éditions B42.',
    synthetic:
        'Textes originaux et compositions pédagogiques. Les contrastes sont accentués pour rendre les effets visibles ; ces valeurs ne constituent pas des normes.',
    sample: 'Le matin, la bibliothèque ouvre sur le jardin. Sur une table, les livres attendent le retour des lecteurs. Les pages gardent la trace discrète de leurs passages : un pli, une note au crayon, une fleur séchée. Une lectrice reprend sa place près de la fenêtre. La lumière avance lentement sur le papier.',
    sampleSecond:
        'Lire demande de retrouver une ligne, puis la suivante. Les blancs ménagent ce passage. Ils séparent les mots et réunissent les phrases dans un même mouvement.',
    sampleTitle: 'Le temps des pages',
    sampleQuote: 'Un blanc peut relier autant qu’il sépare.',
    sampleNote: '1. Observation fictive d’une salle de lecture.',
    sampleCaption: 'Figure 1 — Une fenêtre et ses proportions.',
    sections: [
        {
            id: 'page-colour',
            title: 'Le gris typographique',
            principle:
                'À distance, le texte forme une surface. Ce « gris » résulte du dessin, de la graisse, de la taille des lettres et de la place laissée au papier. Deux familles au même corps ne produisent pas nécessairement la même densité.',
            labels: ['Composition serrée', 'Composition plus ouverte'],
            notes: [
                'Graisse renforcée, interligne court : les lignes se soudent visuellement.',
                'La même matière avec plus d’air : les lignes se distinguent, la page s’éclaircit.',
            ],
            nuance: 'Une page plus claire n’est pas automatiquement meilleure. Une trop grande dispersion peut fragmenter la lecture. Chercher une densité cohérente avec le texte, le support et sa distance de lecture.',
        },
        {
            id: 'page-rhythm',
            title: 'La ligne et son rythme',
            principle:
                'La mesure est la longueur de la ligne composée. Elle dialogue avec le corps et l’interligne : une ligne longue demande de retrouver son départ plus loin ; une ligne courte multiplie les retours.',
            labels: ['Mesure longue, interligne court', 'Mesure contenue, interligne ouvert'],
            notes: [
                'Le regard parcourt davantage de mots avant chaque retour.',
                'Le retour est plus proche, mais devient aussi plus fréquent.',
            ],
            nuance: 'Il n’existe pas de nombre magique de caractères. La langue, la largeur des lettres, le genre du texte et la taille réelle de lecture changent l’équilibre. Observer des paragraphes entiers, pas seulement une ligne témoin.',
        },
        {
            id: 'page-setting',
            title: 'Composer le paragraphe',
            principle:
                'La justification aligne les deux bords en répartissant les espaces. Le drapeau conserve des espaces plus réguliers entre les mots et laisse varier la fin des lignes. Les deux demandent un travail attentif.',
            labels: ['Espaces volontairement excessifs', 'Drapeau à droite'],
            notes: [
                'Défaut construit : espaces entre mots augmentés et justification, sans césure. Les trous rompent la continuité.',
                'Les fins de ligne varient. Observer la silhouette du bord et les lignes isolées trop courtes.',
            ],
            nuance: 'La césure peut aider la justification, mais elle dépend ici de la langue, des dictionnaires et du navigateur. L’exemple défectueux la désactive volontairement. Dans une composition soignée, contrôler aussi les césures successives et les dernières lignes.',
        },
        {
            id: 'page-whitespace',
            title: 'Les blancs de la page',
            principle:
                'Les marges situent le bloc de texte dans la page. En double page, la marge intérieure rencontre la reliure ; la marge extérieure accueille la main et peut recevoir des notes. Le blanc participe à la construction.',
            labels: ['Bloc proche des bords', 'Marges différenciées'],
            notes: [
                'Le texte occupe beaucoup de surface ; l’ouverture et la prise en main doivent encore être considérées.',
                'Le pied et les marges ménagent une respiration autour du même texte.',
            ],
            nuance: 'Les marges se jugent sur une double page au format réel. Une reliure peu ouvrante peut absorber une partie du petit fond. Aucun rapport géométrique ne remplace cette observation matérielle.',
        },
        {
            id: 'page-hierarchy',
            title: 'Organiser les niveaux de lecture',
            principle:
                'Un lecteur doit reconnaître la fonction d’un élément avant d’en lire tout le contenu. Taille, graisse, position et espacement construisent ensemble ces repères.',
            labels: ['Tous les niveaux semblables', 'Fonctions différenciées'],
            notes: [
                'Titre, citation, note et légende rivalisent avec le texte courant.',
                'Une hiérarchie sobre distingue le titre, le texte, la citation, la note et la légende.',
            ],
            nuance: 'Multiplier les différences finit par affaiblir le système. Chaque distinction doit correspondre à une fonction et rester cohérente au fil des pages. Les notes doivent demeurer lisibles, même lorsqu’elles sont discrètes.',
        },
    ],
};
