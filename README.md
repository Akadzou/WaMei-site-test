# WaMei

Page d’accueil du site WaMei — studio indépendant de design et de développement.

## Structure

- `index.html` — la page (contenu, sections et formulaire)
- `assets/styles.css` — styles, mise en page responsive et animations
- `assets/main.js` — menu mobile, navigation active, révélations au défilement et formulaire
- `assets/fonts.css` + `assets/fonts/` — polices auto-hébergées (Instrument Serif, Inter)
- `favicon.svg` — icône du site

Aucune dépendance, aucun build : le site est un ensemble de fichiers statiques.

## Aperçu en local

```bash
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>.

## Contenu à personnaliser

Les textes, les projets présentés (« Aurore », « Matière », « Horizon ») et l’adresse
`bonjour@wamei.fr` sont des contenus de démonstration. Avant une mise en ligne réelle :

- remplacer les textes et les études de cas par les contenus définitifs ;
- mettre à jour l’adresse e-mail dans `index.html` et `assets/main.js` ;
- adapter les mentions du pied de page.

Le formulaire de contact ne dépend d’aucun serveur : il valide les champs côté client,
puis ouvre la messagerie du visiteur avec un message prérempli.

## Qualité

- HTML sémantique, lien d’évitement, navigation au clavier et libellés explicites ;
- contrastes vérifiés, focus visible, `prefers-reduced-motion` respecté ;
- responsive de 320 px aux grands écrans ;
- polices auto-hébergées sous licence SIL Open Font License (voir `assets/fonts/`).
