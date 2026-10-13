# Polices locales de référence

Le serveur Vite peut charger un dossier facultatif `local-fonts/active`. Il est
ignoré par Git et n'est pas inclus dans les builds de production. Sans ce dossier,
l'atelier utilise ses polices embarquées et les imports enregistrés dans le
navigateur.

`local-fonts/active/manifest.json` contient une version `1` et un tableau `fonts` :

```json
{
    "version": 1,
    "fonts": [
        {
            "faceId": "garamond",
            "slot": "regular",
            "name": "AGaramondPro-Regular.otf",
            "file": "garamond/regular.otf"
        }
    ]
}
```

Chaque fichier occupe le chemin `<faceId>/<slot>.<extension>` : face du catalogue,
slot `regular`, `italic`, `bold` ou `boldItalic`, extension OTF, TTF, WOFF ou WOFF2.
Le nom d'origine est conservé dans `name`. Le manifeste local peut aussi conserver
la source et l'empreinte du téléchargement.

Le serveur expose uniquement ces chemins et le manifeste sur `/__atelier-fonts`.
Au démarrage, l'atelier inspecte les fichiers et emploie les mêmes octets pour le
rendu CSS et les contours. Les imports du navigateur ont priorité sur chaque
coupe ; leur retrait rétablit la coupe du dossier local. Une coupe du dossier
local ne se supprime pas depuis le stockage du navigateur.

Les exemples commentés du mode **Apprendre** en Anatomie gardent leurs fichiers
embarqués pour que les descriptions et repères vérifiés restent exacts. Le mode
**Explorer**, le comparateur et les autres salles utilisent les références
locales. Les styles absents conservent leur repli explicite du cours.
