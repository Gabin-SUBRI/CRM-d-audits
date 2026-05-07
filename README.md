# Outil d'audit RGAA local

Analyse automatique de l'accessibilité d'un site web basée sur axe-core + vérifications légales RGAA.

## Installation

```bash
# 1. Installer les dépendances (Node.js requis)
npm install

# 2. Lancer l'outil
npm start
```

Ouvre ensuite **http://localhost:3000** dans ton navigateur.

## Ce que l'outil vérifie

### Obligations légales RGAA
- ✅ Mention RGAA en page d'accueil (obligatoire)
- ✅ Lien vers déclaration d'accessibilité
- ✅ Attribut `lang` sur la balise `<html>`
- ✅ Balise H1 présente et unique
- ✅ Textes alternatifs sur les images
- ✅ Labels sur les champs de formulaire

### Violations axe-core (WCAG 2.0 / 2.1 AA)
- Contrastes de couleurs insuffisants
- Structure des titres incorrecte
- Éléments interactifs non accessibles au clavier
- Et ~50 autres critères automatisables

## Stack technique

- **Node.js** + **Express** — serveur local
- **Puppeteer** — navigateur headless pour ouvrir les sites
- **axe-core** — moteur d'audit WCAG/RGAA

## Prérequis

- Node.js 18+
- npm
