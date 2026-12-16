# Gardenz — maquette

Refonte de la page d'accueil de [gardenz.fr](https://www.gardenz.fr/) : même logo, même charte (vert `#63b232`, brun `#531b0e`, jaune `#f5d700`, crème, typos Big Shoulders Display + Poppins), avec une exécution plus haut de gamme.

Site statique, sans build. Pages :

- `index.html` : accueil
- `catalogue.html?c=all|new|cbd|neo|head|nature|promo` : catalogue par catégorie (filtres, recherche, tri)
- `product.html?id=<slug>` : fiche produit (59 produits, données et photos reprises de gardenz.fr)
- `checkout.html` : parcours de commande en 3 étapes (maquette, aucun paiement réel ; le paiement renvoie vers Up2Pay sur le vrai site)

Données produits : `assets/data/products.js`. Éléments partagés (en-tête, panier, pied de page) : `assets/js/common.js`.

## Lancer en local

```bash
python -m http.server 5178
```

## Déployer sur Vercel

Importer le repo dans Vercel avec le preset **Other**, sans commande de build, et `.` comme dossier de sortie.
