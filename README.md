# Amphi — prototype de gestion pédagogique universitaire

Université Saad Dahlab Blida 1 · Faculté de Technologie · Département d’électronique.
Filière Télécommunications · spécialité Réseaux et télécommunications (domaine ST).

Promotion principale : **M2 Réseaux et télécoms, semestre 1 (S3), 60 étudiants, groupes G1 et G2**, avec les modules,
les enseignants, les salles et les horaires de l’emploi du temps officiel : RSFRM, VoIP, IoT N, CSR, T. Web, RE, RDCM.
Projet étudiant (module TWEB) : toutes les notes, absences et résultats sont fictifs.

Prototype interactif en **HTML, CSS et JavaScript pur** (sans framework, sans serveur).
Il servira de maquette et de partie « front » à la version PHP / MySQL.

## Lancer le prototype

Double-cliquez sur `index.html` : tout fonctionne dans le navigateur, même sans serveur.
Vos modifications sont gardées dans le navigateur (`localStorage`) ;
« Paramètres › Réinitialiser la démo » efface tout.

Comptes de démonstration (menu sous votre nom, ou Ctrl+K) :

| Compte | Rôle | Ce qu’il montre |
|---|---|---|
| Samia Ouali | Scolarité | import CSV, justificatifs, levée d’anonymat, audit |
| N. Tidjani | Chef de département | statistiques, délibérations, PV, règlement |
| Dr Berkat Z. | Enseignante (T. Web, TP de RSFRM) | saisie des notes, appel, réclamations, radar |
| Chaima Koussa | Étudiante (M2 RT, G1) | simulateur, assiduité, réclamations, entraînement |

## Importer la liste Excel des étudiants

Étudiants › « Importer une liste Excel » (scolarité, chef de département et enseignants) :
choisir ou glisser un fichier **.xlsx, .xls, .ods ou .csv**, ou coller les cellules copiées depuis Excel.
Les colonnes sont reconnues par leur titre : Matricule, Nom, Prénom (ou « Nom et prénom »), Groupe, Email (facultatif).
Les lignes de titre au-dessus du tableau sont ignorées ; chaque ligne est contrôlée (doublons, matricule ou nom manquant,
groupe inexistant) avant l’import. Sans colonne Groupe, les étudiants sont répartis automatiquement entre les groupes.
« Exporter en Excel » télécharge la liste affichée en .xlsx.

**Photo d’une liste** : on photographie la liste papier avec le téléphone (ou on choisit une image).
Le texte est lu sur l’appareil avec Tesseract (OCR, licence Apache 2.0, fichiers dans `js/vendor/ocr`),
la photo n’est envoyée nulle part. Le tableau reconnu s’affiche à côté de la photo, modifiable ligne par ligne
avec le même contrôle que l’import Excel, puis on l’exporte en Excel ou on l’importe dans Amphi.
Avant la lecture, la photo est préparée dans le navigateur (canvas, `js/views/photo.js`) :
1. mise à l’échelle (environ 2200 px pour le grand côté) ;
2. noir et blanc adaptatif (méthode de Bradley-Roth avec une image intégrale) : résiste à une ombre ou à un éclairage inégal ;
3. redressement : l’angle (de −6° à +6°) qui aligne le mieux les lignes de texte est cherché par projection, puis la photo est tournée ;
4. effacement des traits du tableau (longues suites de pixels noirs), qui gênent beaucoup la lecture.
Ensuite, chaque ligne lue est découpée en matricule (plus longue suite de chiffres), nom (mots en majuscules), prénom et groupe,
avec la correction des confusions fréquentes (« |lyes » → Ilyes, « Gi » → G1, bribes d’une colonne Signature vide).
Testé sur une feuille de 22 étudiants photographiée de travers avec un éclairage inégal : 22 matricules sur 22 lus correctement.
La lecture marche bien sur une liste imprimée ; elle est peu fiable sur une liste manuscrite.

Dans la version PHP : lire le fichier avec la bibliothèque PhpSpreadsheet (ou un CSV avec fgetcsv),
puis insérer chaque ligne valide avec une requête préparée.

## Cinq styles au choix

Bouton pinceau en haut de l’écran, ou Paramètres › Style de l’application :

- **Ville des Roses** (par défaut) : Blida en couleurs, fond clair et aéré, couverture rose poudré, illustration de roses et de fleurs d’oranger, vert frais pour les actions, rose pour les corrections, orange pour les avertissements ;
- **Cahier** : couverture bleu encre, papier à carreaux, marge rouge, stylo rouge, surligneur ;
- **Tableau noir** : ardoise verte, cadre en bois, titres à la craie, cadres dessinés à la main ;
- **Zellige** : bleu de Fès, étoiles à huit branches, frise, fenêtre en arc pour le QR code ;
- **Affiche** : style suisse, noir, bleu Klein, jaune vif, typographie massive, ombres franches.

Chaque style est un bloc `[data-skin=…]` à la fin de `css/app.css` : il redéfinit les variables
de couleur et de police, plus quelques détails propres à son univers.

## Installer Amphi comme une application sur téléphone

Le dossier contient tout ce qu’il faut pour une application web installable (PWA) :
`manifest.webmanifest` (nom, couleurs, icônes), `sw.js` (fonctionnement sans réseau) et le dossier `icons/`.
Le téléphone n’accepte l’installation que si l’application est servie en **https**. Le plus simple, gratuitement :

1. Créer un compte sur github.com, puis un dépôt public nommé `amphi`.
2. « Add file › Upload files » : déposer **le contenu** du dossier (index.html, manifest.webmanifest, sw.js, css, js, icons, sql).
3. Settings › Pages › Branch `main`, dossier `/ (root)` › Save. Après une minute, l’adresse
   `https://<ton-pseudo>.github.io/amphi/` est en ligne.
4. Sur le téléphone, ouvrir cette adresse :
   - Android (Chrome) : bouton « Installer » dans l’application, ou menu ⋮ › « Installer l’application » ;
   - iPhone (Safari) : bouton Partager › « Sur l’écran d’accueil ».
5. L’icône Amphi apparaît sur l’écran d’accueil ; l’application s’ouvre en plein écran et fonctionne sans réseau.

Après une modification, changer `VERSION` dans `sw.js` (amphi-v2, amphi-v3…) pour que les téléphones prennent la nouvelle version.
Attention : un dépôt GitHub Pages est public. Toute personne qui a l’adresse verra les noms des enseignants affichés dans la démo.

## Organisation du code

```
index.html            coquille de la page, ordre de chargement des scripts
css/app.css           tout le style (thème clair/sombre, arabe de droite à gauche, mobile)
js/i18n.js            traductions français / anglais / arabe
js/data.js            données de démonstration (= futures tables MySQL)
js/calc.js            règles LMD : moyennes, crédits, compensation, rattrapage,
                      exclusions, risque de décrochage, simulateur, anomalies
js/store.js           état, sauvegarde, journal d’audit chaîné, notifications, hors-ligne
js/ui.js              icônes, fenêtres, routeur (#page), palette Ctrl+K
js/charts.js          graphiques faits main (histogramme, barres, nuage de points)
js/views/*.js         un fichier par écran
js/vendor/qrcode.min.js  QR codes des relevés vérifiables (licence MIT, Kazuhiko Arase)
js/vendor/xlsx.core.min.js  lecture et écriture des fichiers Excel (SheetJS, licence Apache 2.0)
sql/schema.sql        schéma MySQL complet pour la version PHP
manifest.webmanifest  description de l’application installable (nom, icônes, couleurs)
sw.js                 service worker : cache des fichiers, fonctionnement hors-ligne
icons/                icônes de l’application (192, 512, masquable, Apple)
```

## Les idées et où les trouver

1. **Appel en un clic** : Appel et absences, avec les seuils d’exclusion calculés automatiquement et les justificatifs.
2. **Simulateur « Combien me faut-il ? »** : compte étudiant › Simulateur (tient compte de l’écart examen/CC de l’étudiant au semestre précédent).
3. **Radar de décrochage** : score sur 100 expliqué (absences, niveau, tendance, travaux manqués).
4. **Saisie anti-erreur et audit** : Saisie des notes › « Stylo rouge » ; une note publiée ne se modifie qu’avec un motif.
5. **Anonymat des copies** : codes, correction par code, levée d’anonymat par la scolarité.
6. **Réclamations** : dépôt dans le délai, réponse, correction tracée.
7. **Banque d’examens** : Entraînement (chronomètre, corrigé débloqué à la fin) et carte de chaleur dans la Bibliothèque.
8. **Recherche dans le contenu** : Bibliothèque, tapez « MQTT », « SIP », « sessions » ou « sous-réseaux ».
9. **Documents avec QR de vérification** : Résultats › Relevé › « Simuler une falsification » puis « Vérifier » (filigrane SPÉCIMEN : documents sans valeur officielle).
10. **Tableaux de bord** : un par rôle, avec analyse par module.
11. **Hors-ligne** : bouton « En ligne » dans la barre du haut ; les saisies sont mises en file puis synchronisées.
12. **Finitions** : thème sombre, français/anglais/arabe, Ctrl+K, notifications.

## Scénario de démonstration (environ 6 minutes)

1. Connexion « Dr Berkat Z. » : le tableau de bord liste ce qui est à faire.
2. Saisie des notes › TP de T. Web : le stylo rouge propose « 15 plutôt que 1,5 », corriger, publier.
3. Appel : marquer deux absents, enregistrer ; l’étudiant à la limite reçoit une alerte.
4. Radar : cliquer sur l’étudiant le plus à risque, le convoquer.
5. Passer en « Chaima Koussa » : notification, simulateur (glisser une note d’examen), dépôt d’une réclamation.
6. Passer en « Scolarité » : lever l’anonymat, ouvrir un relevé, le falsifier, montrer que la vérification le détecte.
7. Journal d’audit : simuler une modification frauduleuse en base, la chaîne se rompt.

## Passer à PHP / MySQL

1. Importer `sql/schema.sql` dans phpMyAdmin.
2. `config.php` : connexion PDO (`new PDO('mysql:host=localhost;dbname=amphi;charset=utf8mb4', …)`).
3. `login.php` : `password_verify()`, `session_start()`, rôle en session.
4. Un script par ressource dans `api/` (notes, presences, reclamations, documents, audit) qui renvoie du JSON avec `json_encode`.
5. Dans les vues, remplacer les lectures de `App.S` par `fetch('api/notes.php?module=…')`.
6. Traduire `js/calc.js` en une classe `Calcul.php` (même logique) : les moyennes officielles sont calculées côté serveur.
7. Sécurité : requêtes préparées partout, `htmlspecialchars` à l’affichage, vérification du rôle dans chaque script, jeton CSRF, fichiers déposés hors de la racine web.
