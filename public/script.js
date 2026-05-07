// ─── Données globales ───
let derniersResultats = null;

// ─── Infos micro-entreprise ───
const ME = {
  nom: "Gabin SUBRI",
  email: "gabin.subri@gmail.com",
  siret: "939 909 867 00011",
  ville: "Lyon",
  activite: "Développeur Web — Audit Accessibilité RGAA",
};

// ─── Helper : sécurise le texte pour jsPDF (garde les accents grâce à Roboto) ───
function ascii(str) {
  if (!str) return "";
  return String(str)
    .replace(/«|»/g, '"')
    .replace(/–|—/g, "-")
    .replace(/\u2019/g, "'")
    .replace(/€/g, "EUR");
}

// ─── Traductions françaises COMPLÈTES ───
const traductions = {
  "image-alt": {
    fr: "Images sans description",
    explication:
      "Certaines images de ce site n'ont pas de texte alternatif. Les personnes malvoyantes utilisent des logiciels qui lisent le contenu à voix haute — sans description, ces images sont invisibles pour elles. C'est aussi pénalisant pour le référencement Google.",
  },
  label: {
    fr: "Champs de formulaire sans étiquette",
    explication:
      "Des champs de saisie (email, téléphone, message…) n'ont pas d'étiquette visible. Une personne naviguant au clavier ou avec un lecteur d'écran ne sait pas ce qu'elle doit renseigner.",
  },
  "color-contrast": {
    fr: "Contraste de couleurs insuffisant",
    explication:
      "Du texte sur ce site est difficile à lire à cause d'un manque de contraste entre la couleur du texte et l'arrière-plan. Cela pose problème aux personnes malvoyantes, daltoniens, ou qui lisent en plein soleil.",
  },
  "heading-order": {
    fr: "Structure des titres désorganisée",
    explication:
      "Les titres de la page (Titre 1, Titre 2, Titre 3…) ne suivent pas un ordre logique. C'est comme un document Word avec des titres dans le désordre — difficile à naviguer pour une personne utilisant un lecteur d'écran.",
  },
  "link-name": {
    fr: "Liens sans intitulé compréhensible",
    explication:
      'Certains liens du site n\'ont pas de texte explicite (par exemple "cliquez ici" sans contexte, ou une icône sans description). Une personne aveugle ne sait pas où ce lien mène.',
  },
  "button-name": {
    fr: "Boutons sans intitulé",
    explication:
      "Des boutons sur le site n'ont pas de nom lisible. Sans étiquette, les personnes utilisant un lecteur d'écran ne savent pas à quoi sert ce bouton.",
  },
  "landmark-one-main": {
    fr: "Structure de page incomplète",
    explication:
      "La page ne possède pas de zone principale identifiée. C'est comme un bâtiment sans plan — les personnes handicapées ne peuvent pas naviguer rapidement vers le contenu principal.",
  },
  region: {
    fr: "Zones de navigation non identifiées",
    explication:
      "Le contenu de la page n'est pas organisé en zones clairement délimitées (en-tête, menu, contenu, pied de page). Cela rend la navigation difficile pour les personnes utilisant des technologies d'assistance.",
  },
  "html-has-lang": {
    fr: "Langue de la page non déclarée",
    explication:
      "Le site n'indique pas dans quelle langue il est rédigé. Les lecteurs d'écran ne peuvent pas choisir la bonne voix de synthèse vocale — le texte français sera lu avec un accent étranger.",
  },
  "document-title": {
    fr: "Titre de page absent",
    explication:
      "La page n'a pas de titre. Le titre apparaît dans l'onglet du navigateur et est lu en premier par les lecteurs d'écran — sans lui, l'utilisateur ne sait pas sur quelle page il se trouve.",
  },
  "frame-title": {
    fr: "Cadres intégrés sans titre",
    explication:
      "Des éléments intégrés (carte Google Maps, vidéo…) n'ont pas de titre descriptif. Les utilisateurs de lecteurs d'écran ne savent pas ce que contient ce cadre.",
  },
  list: {
    fr: "Listes mal structurées",
    explication:
      "Des listes d'éléments sur le site ne sont pas codées correctement. Cela perturbe les lecteurs d'écran qui ne peuvent pas annoncer \"liste de 5 éléments\" à l'utilisateur.",
  },
  "duplicate-id": {
    fr: "Identifiants en double dans la page",
    explication:
      "Certains éléments de la page ont le même identifiant unique, ce qui est interdit. Cela peut provoquer des erreurs de navigation et perturber les technologies d'assistance.",
  },
  bypass: {
    fr: 'Pas de lien "Aller au contenu"',
    explication:
      "Le site ne propose pas de raccourci pour sauter directement au contenu principal. Les personnes naviguant au clavier doivent traverser tout le menu à chaque page — très fastidieux.",
  },
  "aria-input-field-name": {
    fr: "Champs de saisie ARIA sans nom accessible",
    explication:
      "Certains champs de formulaire avancés (utilisant la technologie ARIA) n'ont pas de nom lisible par les technologies d'assistance. Les personnes utilisant un lecteur d'écran ne savent pas quoi renseigner dans ces champs.",
  },
  "aria-toggle-field-name": {
    fr: "Boutons bascule sans nom accessible",
    explication:
      "Des boutons de type interrupteur (case à cocher, radio, switch…) n'ont pas de nom lisible. Un utilisateur de lecteur d'écran ne peut pas savoir ce que ce bouton active ou désactive.",
  },
  "link-in-text-block": {
    fr: "Liens indistinguables sans la couleur",
    explication:
      "Certains liens dans le texte ne se distinguent que par leur couleur. Pour les personnes daltoniennes ou en mode impression noir/blanc, ces liens sont invisibles et le texte devient incompréhensible.",
  },
  "meta-viewport": {
    fr: "Zoom mobile désactivé",
    explication:
      "Le site empêche les utilisateurs de zoomer sur mobile. Les personnes malvoyantes ont souvent besoin d'agrandir le contenu pour le lire — cette restriction les exclut directement.",
  },
  "nested-interactive": {
    fr: "Éléments interactifs imbriqués",
    explication:
      "Des éléments cliquables (liens, boutons) sont imbriqués les uns dans les autres. Cela provoque des comportements imprévisibles pour les utilisateurs au clavier et les lecteurs d'écran.",
  },
  "aria-allowed-attr": {
    fr: "Attributs ARIA non autorisés",
    explication:
      "Certains éléments du site ont des attributs d'accessibilité incorrects. Cela peut provoquer des comportements inattendus pour les utilisateurs de technologies d'assistance.",
  },
  "aria-required-children": {
    fr: "Structure ARIA incomplète",
    explication:
      "Des composants d'interface nécessitent des éléments enfants spécifiques pour être accessibles. Sans eux, les lecteurs d'écran ne peuvent pas interpréter correctement ces composants.",
  },
  "aria-required-parent": {
    fr: "Élément ARIA hors contexte",
    explication:
      "Certains éléments d'interface sont placés en dehors de leur conteneur requis. Cela désorganise la structure perçue par les technologies d'assistance.",
  },
  "aria-roles": {
    fr: "Rôles ARIA invalides",
    explication:
      "Des éléments du site utilisent des rôles d'accessibilité qui n'existent pas. Les lecteurs d'écran ne savent pas comment interpréter ces éléments.",
  },
  "aria-hidden-focus": {
    fr: "Éléments cachés mais focalisables",
    explication:
      "Des éléments masqués aux technologies d'assistance peuvent quand même recevoir le focus clavier. Cela crée une confusion lors de la navigation au clavier.",
  },
  "scrollable-region-focusable": {
    fr: "Zones scrollables non accessibles au clavier",
    explication:
      "Des zones de contenu défilantes ne peuvent pas être atteintes au clavier. Les utilisateurs qui ne peuvent pas utiliser une souris sont bloqués.",
  },
  "select-name": {
    fr: "Listes déroulantes sans étiquette",
    explication:
      "Des menus déroulants n'ont pas de description. Les personnes utilisant un lecteur d'écran ne savent pas ce qu'elles sélectionnent.",
  },
  "svg-img-alt": {
    fr: "Images SVG sans description",
    explication:
      "Des icônes ou illustrations vectorielles n'ont pas de texte alternatif. Elles sont invisibles pour les lecteurs d'écran.",
  },
  "td-headers-attr": {
    fr: "Tableaux mal structurés",
    explication:
      "Des cellules de tableau ne sont pas correctement associées à leurs en-têtes. Les lecteurs d'écran ne peuvent pas expliquer le contexte de chaque cellule.",
  },
  "th-has-data-cells": {
    fr: "En-têtes de tableau sans données associées",
    explication:
      "Des en-têtes de tableau ne correspondent à aucune cellule de données. La structure du tableau est incompréhensible pour les technologies d'assistance.",
  },
  "video-caption": {
    fr: "Vidéos sans sous-titres",
    explication:
      "Des vidéos présentes sur le site n'ont pas de sous-titres. Les personnes sourdes ou malentendantes ne peuvent pas accéder au contenu audio.",
  },
};

const niveauxFR = {
  critical: "Critique",
  serious: "Sérieux",
  moderate: "Modéré",
  minor: "Mineur",
};

function traduire(v) {
  const t = traductions[v.id];
  return {
    nomFR: t ? t.fr : v.description,
    explication: t
      ? t.explication
      : `Ce problème (${v.id}) affecte l'accessibilité du site et peut pénaliser les utilisateurs en situation de handicap.`,
  };
}

// ─── Grille tarifaire COMPLÈTE ───
const tarifs = {
  mention: {
    label: "Ajout de la mention RGAA en page d'accueil",
    oneshot: 80,
    delai: "1 jour",
  },
  declaration: {
    label: "Rédaction de la déclaration d'accessibilité",
    oneshot: 150,
    delai: "2 jours",
  },
  lang: {
    label: "Déclaration de la langue du site",
    oneshot: 40,
    delai: "1 jour",
  },
  h1: {
    label: "Correction de la structure des titres H1",
    oneshot: 90,
    delai: "1 jour",
  },
  "image-alt": {
    label: "Ajout des descriptions sur les images",
    oneshot: 120,
    delai: "1-2 jours",
  },
  label: {
    label: "Correction des étiquettes de formulaire",
    oneshot: 100,
    delai: "1 jour",
  },
  "color-contrast": {
    label: "Correction des contrastes de couleurs",
    oneshot: 180,
    delai: "2-3 jours",
  },
  "heading-order": {
    label: "Réorganisation de la hiérarchie des titres",
    oneshot: 90,
    delai: "1 jour",
  },
  "link-name": {
    label: "Correction des intitulés de liens",
    oneshot: 80,
    delai: "1 jour",
  },
  "button-name": {
    label: "Correction des intitulés de boutons",
    oneshot: 80,
    delai: "1 jour",
  },
  "landmark-one-main": {
    label: "Mise en place de la structure de page",
    oneshot: 120,
    delai: "1-2 jours",
  },
  region: {
    label: "Identification des zones de navigation",
    oneshot: 100,
    delai: "1 jour",
  },
  "html-has-lang": {
    label: "Déclaration de la langue (balise HTML)",
    oneshot: 40,
    delai: "1 jour",
  },
  "document-title": {
    label: "Ajout ou correction du titre de page",
    oneshot: 50,
    delai: "1 jour",
  },
  "frame-title": {
    label: "Titrage des cadres intégrés",
    oneshot: 60,
    delai: "1 jour",
  },
  list: {
    label: "Correction de la structure des listes",
    oneshot: 80,
    delai: "1 jour",
  },
  "duplicate-id": {
    label: "Correction des identifiants en double",
    oneshot: 70,
    delai: "1 jour",
  },
  bypass: {
    label: 'Ajout du lien "Aller au contenu"',
    oneshot: 60,
    delai: "1 jour",
  },
  "aria-input-field-name": {
    label: "Correction des champs ARIA sans nom accessible",
    oneshot: 90,
    delai: "1 jour",
  },
  "aria-toggle-field-name": {
    label: "Correction des boutons bascule sans nom",
    oneshot: 80,
    delai: "1 jour",
  },
  "link-in-text-block": {
    label: "Différenciation visuelle des liens dans le texte",
    oneshot: 70,
    delai: "1 jour",
  },
  "meta-viewport": {
    label: "Réactivation du zoom mobile",
    oneshot: 40,
    delai: "1 jour",
  },
  "nested-interactive": {
    label: "Correction des éléments interactifs imbriqués",
    oneshot: 100,
    delai: "1-2 jours",
  },
  "aria-allowed-attr": {
    label: "Correction des attributs ARIA invalides",
    oneshot: 80,
    delai: "1 jour",
  },
  "aria-required-children": {
    label: "Correction de la structure ARIA",
    oneshot: 90,
    delai: "1 jour",
  },
  "aria-required-parent": {
    label: "Repositionnement des éléments ARIA hors contexte",
    oneshot: 80,
    delai: "1 jour",
  },
  "aria-roles": {
    label: "Correction des rôles ARIA invalides",
    oneshot: 70,
    delai: "1 jour",
  },
  "aria-hidden-focus": {
    label: "Correction des éléments cachés mais focalisables",
    oneshot: 60,
    delai: "1 jour",
  },
  "scrollable-region-focusable": {
    label: "Accessibilité clavier des zones défilantes",
    oneshot: 80,
    delai: "1 jour",
  },
  "select-name": {
    label: "Étiquetage des listes déroulantes",
    oneshot: 60,
    delai: "1 jour",
  },
  "svg-img-alt": {
    label: "Descriptions des images SVG",
    oneshot: 70,
    delai: "1 jour",
  },
  "video-caption": {
    label: "Ajout de sous-titres sur les vidéos",
    oneshot: 200,
    delai: "3-5 jours",
  },
};

const MAINTENANCE_MENSUELLE = 79;
const AUDIT_ANNUEL = 149;

function calculerDevis(data) {
  var lignes = [];
  var rgaa = data.rgaa;
  var violations = data.violations;
  if (!rgaa.hasMention) lignes.push(tarifs.mention);
  if (!rgaa.hasDeclarationLink) lignes.push(tarifs.declaration);
  if (!rgaa.htmlLang) lignes.push(tarifs.lang);
  if (rgaa.h1Count !== 1) lignes.push(tarifs.h1);
  violations.forEach(function (v) {
    if (tarifs[v.id])
      lignes.push(Object.assign({}, tarifs[v.id], { count: v.count }));
  });
  var totalOneshot = lignes.reduce(function (s, l) {
    return s + l.oneshot;
  }, 0);
  var delaiMax = lignes.reduce(function (max, l) {
    var j = parseInt(l.delai.split("-").pop());
    return j > max ? j : max;
  }, 0);
  return { lignes: lignes, totalOneshot: totalOneshot, delaiMax: delaiMax };
}

// ─── Résumé exécutif ───
function genererResumeExecutif(data) {
  var score = data.score;
  var rgaa = data.rgaa;
  var rgaaScore = data.rgaaScore || { ok: 0, total: 6 };
  var summary = data.summary;

  var conformiteLegale =
    rgaaScore.ok === rgaaScore.total
      ? "conforme"
      : rgaaScore.ok >= 4
        ? "partiellement conforme"
        : "non conforme";

  var risqueLegal =
    !rgaa.hasMention || !rgaa.hasDeclarationLink
      ? "expose votre structure à une amende pouvant atteindre 25 000 €"
      : "ne présente pas de risque légal immédiat";

  var niveauTech =
    score >= 70
      ? "bon niveau technique"
      : score >= 40
        ? "niveau technique moyen"
        : "niveau technique insuffisant";

  var nbProblemes = summary.total;
  var nbCritiques = summary.critical + summary.serious;

  var resume =
    `Ce site présente un ${niveauTech} (score ${score}/100) ` +
    `mais est juridiquement ${conformiteLegale} aux obligations RGAA (${rgaaScore.ok}/${rgaaScore.total} critères légaux respectés). `;

  if (!rgaa.hasMention || !rgaa.hasDeclarationLink) {
    resume += `L'absence de ${!rgaa.hasMention ? "la mention RGAA" : ""}${!rgaa.hasMention && !rgaa.hasDeclarationLink ? " et de " : ""}${!rgaa.hasDeclarationLink ? "la déclaration d'accessibilité" : ""} ${risqueLegal}. `;
  }

  if (nbProblemes > 0) {
    resume += `L'audit automatique a détecté ${nbProblemes} problème${nbProblemes > 1 ? "s" : ""} d'accessibilité`;
    if (nbCritiques > 0) {
      resume += `, dont ${nbCritiques} prioritaire${nbCritiques > 1 ? "s" : ""} (critique${nbCritiques > 1 ? "s" : ""} ou sérieux)`;
    }
    resume += ".";
  } else {
    resume +=
      "Aucun problème automatique détecté — un audit manuel reste recommandé pour une conformité totale.";
  }

  return resume;
}

// ─── Lancement de l'audit ───
document.getElementById("urlInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") lancerAudit();
});

async function lancerAudit() {
  const url = document.getElementById("urlInput").value.trim();
  if (!url) return;

  document.getElementById("results").classList.remove("visible");
  document.getElementById("errorBox").classList.remove("visible");
  document.getElementById("loader").classList.add("visible");
  document.getElementById("auditBtn").disabled = true;
  derniersResultats = null;

  try {
    const res = await fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Erreur inconnue");
    derniersResultats = data;
    afficherResultats(data);
  } catch (err) {
    const box = document.getElementById("errorBox");
    box.textContent = "Erreur : " + err.message;
    box.classList.add("visible");
  } finally {
    document.getElementById("loader").classList.remove("visible");
    document.getElementById("auditBtn").disabled = false;
  }
}

// ─── Affichage des résultats ───
function afficherResultats(data) {
  const { score, url, date, rgaa, violations, summary, rgaaScore } = data;

  const circle = document.getElementById("scoreCircle");
  circle.className =
    "score-circle " + (score >= 70 ? "good" : score >= 40 ? "medium" : "bad");
  document.getElementById("scoreValue").textContent = score + "%";
  document.getElementById("scoreLabel").textContent =
    score >= 70
      ? "Bonne accessibilité"
      : score >= 40
        ? "Accessibilité partielle"
        : "Accessibilité insuffisante";
  document.getElementById("resultUrl").textContent = url;
  document.getElementById("resultDate").textContent = "Analysé le " + date;

  const resumeEl = document.getElementById("resumeExecutif");
  if (resumeEl) resumeEl.textContent = genererResumeExecutif(data);

  const checks = [
    {
      ok: rgaa.hasMention,
      label: "Mention RGAA en page d'accueil",
      sub: rgaa.hasMention ? "Présente" : "Absente — amende jusqu'à 25 000 €",
      explication: rgaa.hasMention
        ? "Le site affiche bien son statut d'accessibilité."
        : "La loi impose d'afficher la mention RGAA en page d'accueil. Son absence est une infraction.",
      icon: rgaa.hasMention ? "✅" : "❌",
    },
    {
      ok: rgaa.hasDeclarationLink,
      label: "Déclaration d'accessibilité",
      sub: rgaa.hasDeclarationLink
        ? "Lien détecté"
        : "Absente — document obligatoire",
      explication: rgaa.hasDeclarationLink
        ? "Le site dispose d'un lien vers sa déclaration d'accessibilité."
        : "Chaque site concerné doit publier une déclaration d'accessibilité. Ce document obligatoire est manquant.",
      icon: rgaa.hasDeclarationLink ? "✅" : "❌",
    },
    {
      ok: !!rgaa.htmlLang,
      label: "Langue du site déclarée",
      sub: rgaa.htmlLang ? "Langue : " + rgaa.htmlLang : "Non déclarée",
      explication: rgaa.htmlLang
        ? "La langue du site est correctement renseignée."
        : "Le site ne précise pas sa langue. Les lecteurs d'écran ne peuvent pas choisir la bonne voix.",
      icon: rgaa.htmlLang ? "✅" : "❌",
    },
    {
      ok: rgaa.h1Count === 1,
      label: "Titre principal de page (H1)",
      sub:
        rgaa.h1Count === 0
          ? "Aucun titre H1"
          : rgaa.h1Count === 1
            ? "Présent"
            : rgaa.h1Count + " titres H1 (trop)",
      explication:
        rgaa.h1Count === 1
          ? "La page possède bien un seul titre principal."
          : rgaa.h1Count === 0
            ? "La page n'a pas de titre principal. Google et les lecteurs d'écran ne savent pas de quoi parle cette page."
            : "La page a plusieurs titres principaux, ce qui crée une confusion.",
      icon: rgaa.h1Count === 1 ? "✅" : "❌",
    },
    {
      ok: rgaa.imagesWithoutAlt === 0,
      label: "Descriptions des images",
      sub:
        rgaa.imagesWithoutAlt === 0
          ? "Toutes décrites"
          : rgaa.imagesWithoutAlt + " image(s) sans description",
      explication:
        rgaa.imagesWithoutAlt === 0
          ? "Toutes les images ont une description textuelle."
          : rgaa.imagesWithoutAlt +
            " image(s) n'ont pas de description. Une personne aveugle ne sait pas ce qu'elles représentent.",
      icon: rgaa.imagesWithoutAlt === 0 ? "✅" : "❌",
    },
    {
      ok: rgaa.inputsWithoutLabel === 0,
      label: "Étiquettes des champs",
      sub:
        rgaa.inputsWithoutLabel === 0
          ? "Tous étiquetés"
          : rgaa.inputsWithoutLabel + " champ(s) sans étiquette",
      explication:
        rgaa.inputsWithoutLabel === 0
          ? "Tous les champs de formulaire sont correctement étiquetés."
          : rgaa.inputsWithoutLabel +
            " champ(s) n'ont pas d'étiquette. Une personne utilisant un lecteur d'écran ne sait pas quoi saisir.",
      icon: rgaa.inputsWithoutLabel === 0 ? "✅" : "❌",
    },
  ];

  document.getElementById("checksGrid").innerHTML = checks
    .map(function (c) {
      return (
        '<div class="check-item ' +
        (c.ok ? "ok" : "fail") +
        '">' +
        '<span class="check-icon">' +
        c.icon +
        "</span>" +
        "<div>" +
        '<div class="check-label">' +
        c.label +
        "</div>" +
        '<div class="check-sub">' +
        c.sub +
        "</div>" +
        '<div class="check-explication">' +
        c.explication +
        "</div>" +
        "</div></div>"
      );
    })
    .join("");

  const niveaux = [
    { key: "critical", label: "Critique" },
    { key: "serious", label: "Sérieux" },
    { key: "moderate", label: "Modéré" },
    { key: "minor", label: "Mineur" },
  ];

  document.getElementById("summaryRow").innerHTML =
    niveaux
      .filter(function (b) {
        return summary[b.key] > 0;
      })
      .map(function (b) {
        return (
          '<span class="badge ' +
          b.key +
          '">' +
          summary[b.key] +
          " " +
          b.label +
          "</span>"
        );
      })
      .join("") ||
    '<span style="font-size:13px;color:var(--muted)">Aucune violation détectée 🎉</span>';

  if (violations.length === 0) {
    document.getElementById("violationsList").innerHTML =
      '<div class="empty-violations">Aucun problème automatique détecté</div>';
  } else {
    document.getElementById("violationsList").innerHTML = violations
      .map(function (v, i) {
        const t = traduire(v);
        return (
          '<div class="violation-item" id="vio-' +
          i +
          '">' +
          '<div class="violation-header" onclick="toggleViolation(\'vio-' +
          i +
          "')\">" +
          '<div class="impact-dot ' +
          v.impact +
          '"></div>' +
          '<div class="violation-name">' +
          t.nomFR +
          "</div>" +
          '<div class="violation-count">' +
          v.count +
          " élément" +
          (v.count > 1 ? "s" : "") +
          "</div>" +
          '<span class="chevron">▼</span>' +
          "</div>" +
          '<div class="violation-detail">' +
          '<div class="explication-client">' +
          '<div class="label">Ce que ça signifie concrètement</div>' +
          "<p>" +
          t.explication +
          "</p>" +
          "</div>" +
          '<span class="impact-label ' +
          v.impact +
          '">Priorité : ' +
          (niveauxFR[v.impact] || v.impact) +
          "</span>" +
          '<br><a href="' +
          v.helpUrl +
          '" target="_blank" rel="noopener">Documentation technique</a>' +
          "</div></div>"
        );
      })
      .join("");
  }

  document.getElementById("results").classList.add("visible");
  document.getElementById("results").scrollIntoView({ behavior: "smooth" });
}

function toggleViolation(id) {
  document.getElementById(id).classList.toggle("open");
}

// ══════════════════════════════════════════════════════
// ─── Export PDF — VERSION CORRIGÉE ───
// ══════════════════════════════════════════════════════
function exporterPDF() {
  if (!derniersResultats) return;

  var jsPDF = window.jspdf.jsPDF;
  var doc = new jsPDF({ unit: "mm", format: "a4" });
  var data = derniersResultats;
  var score = data.score;
  var url = data.url;
  var siteName = ascii(data.siteName || url);
  var date = data.date;
  var rgaa = data.rgaa;
  var violations = data.violations;
  var summary = data.summary;
  var rgaaScore = data.rgaaScore || { ok: 0, total: 6 };
  var screenshotBase64 = data.screenshotBase64 || null;

  var M = 20;
  var W = 210 - M * 2;
  var y = 0;

  // ── Enregistrement de la police Roboto ──
  if (window.RobotoRegular && window.RobotoBold) {
    doc.addFileToVFS("Roboto-Regular.ttf", window.RobotoRegular);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.addFileToVFS("Roboto-Bold.ttf", window.RobotoBold);
    doc.addFont("Roboto-Bold.ttf", "Roboto", "bold");
  }
  var FONT = window.RobotoRegular ? "Roboto" : "helvetica";

  // ── Helpers ──
  function txt(texte, x, yy, opts) {
    var str = ascii(texte);
    if (!str) return;
    if (opts) doc.text(str, x, yy, opts);
    else doc.text(str, x, yy);
  }
  function fc(r, g, b) {
    doc.setFillColor(r, g, b);
  }
  function tc(r, g, b) {
    doc.setTextColor(r, g, b);
  }
  function dc(r, g, b) {
    doc.setDrawColor(r, g, b);
  }
  function bold(size) {
    doc.setFontSize(size);
    doc.setFont(FONT, "bold");
  }
  function normal(size) {
    doc.setFontSize(size);
    doc.setFont(FONT, "normal");
  }

  // ── Pied de page (appelé UNE SEULE FOIS à la fin) ──
  function ajouterPiedDePages() {
    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      dc(220, 220, 228);
      doc.setLineWidth(0.3);
      doc.line(M, 282, 210 - M, 282);
      tc(130, 130, 145);
      normal(7);
      txt(ME.nom + " — Audit accessibilite RGAA — " + ME.email, M, 287);
      txt("Page " + p + " / " + total, 210 - M, 287, { align: "right" });
    }
  }

  // ── Saut de page si besoin ──
  function checkPage(h) {
    if (!h) h = 10;
    if (y + h > 275) {
      doc.addPage();
      y = 20;
    }
  }

  // ── Titre de section ──
  function titreSection(texte) {
    checkPage(14);
    y += 5;
    fc(240, 245, 255);
    doc.rect(M, y, W, 8, "F");
    fc(30, 90, 200);
    doc.rect(M, y, 3, 8, "F");
    tc(30, 90, 200);
    bold(8);
    txt(texte.toUpperCase(), M + 6, y + 5.5);
    y += 13;
  }

  // ══════════════════════════════════════
  // PAGE 1 — EN-TÊTE
  // ══════════════════════════════════════
  fc(30, 90, 200);
  doc.rect(0, 0, 6, 297, "F");
  fc(247, 247, 250);
  doc.rect(6, 0, 204, 52, "F");

  // Titre
  tc(30, 90, 200);
  bold(18);
  txt("RAPPORT D'AUDIT", M, 16);
  tc(100, 100, 115);
  normal(10);
  txt("Accessibilite numerique — RGAA 4.1", M, 24);

  dc(30, 90, 200);
  doc.setLineWidth(0.4);
  doc.line(M, 29, 150, 29);

  // Infos site audité
  tc(40, 40, 55);
  bold(9);
  txt(siteName, M, 36);
  tc(100, 100, 115);
  normal(8);
  txt(ascii(url), M, 42);
  txt("Date : " + ascii(date), M, 48);

  // Infos prestataire (en haut à droite)
  tc(100, 100, 115);
  normal(7.5);
  txt(ME.nom, 210 - M, 16, { align: "right" });
  txt(ME.email, 210 - M, 21, { align: "right" });
  txt("SIRET : " + ME.siret, 210 - M, 26, { align: "right" });
  txt(ME.ville, 210 - M, 31, { align: "right" });

  y = 60;

  // ── Capture d'écran ──
  if (screenshotBase64) {
    try {
      var imgW = W;
      var imgH = Math.round(imgW * (800 / 1280));
      checkPage(imgH + 12);
      titreSection("Apercu du site audite");
      dc(200, 200, 215);
      doc.setLineWidth(0.3);
      doc.rect(M, y, imgW, imgH);
      doc.addImage(
        "data:image/jpeg;base64," + screenshotBase64,
        "JPEG",
        M,
        y,
        imgW,
        imgH,
      );
      y += imgH + 10;
    } catch (e) {
      console.warn("Screenshot impossible :", e);
    }
  }

  // ── Résumé exécutif ──
  titreSection("Resume executif");
  var resumeText = ascii(genererResumeExecutif(data));
  var resumeLignes = doc.splitTextToSize(resumeText, W - 10);
  var resumeH = resumeLignes.length * 5 + 10;
  checkPage(resumeH);

  fc(235, 242, 255);
  doc.roundedRect(M, y - 3, W, resumeH, 2, 2, "F");
  fc(30, 90, 200);
  doc.rect(M, y - 3, 3, resumeH, "F");

  tc(30, 30, 45);
  normal(8.5);
  resumeLignes.forEach(function (l) {
    txt(l, M + 7, y + 2);
    y += 5;
  });
  y += 8;

  // ── Scores ──
  titreSection("Scores d'accessibilite");

  // Score technique
  var scoreColor =
    score >= 70 ? [30, 160, 100] : score >= 40 ? [200, 140, 10] : [210, 50, 50];
  fc(scoreColor[0], scoreColor[1], scoreColor[2]);
  doc.circle(M + 14, y + 10, 13, "F");
  tc(255, 255, 255);
  bold(12);
  txt(score + "%", M + 14, y + 11.5, { align: "center" });

  var scoreLabel =
    score >= 70
      ? "Bonne accessibilite"
      : score >= 40
        ? "Accessibilite partielle"
        : "Accessibilite insuffisante";
  tc(20, 20, 35);
  bold(11);
  txt(scoreLabel, M + 32, y + 7);
  tc(100, 100, 115);
  normal(8);
  txt("Score technique (axe-core / WCAG 2.1 AA)", M + 32, y + 13);
  txt(
    summary.critical +
      " critique(s)   " +
      summary.serious +
      " serieux   " +
      summary.moderate +
      " modere(s)   " +
      summary.minor +
      " mineur(s)",
    M + 32,
    y + 19,
  );
  y += 26;

  // Score légal
  checkPage(18);
  var legalPct = Math.round((rgaaScore.ok / rgaaScore.total) * 100);
  var legalColor =
    legalPct === 100
      ? [30, 160, 100]
      : legalPct >= 67
        ? [200, 140, 10]
        : [210, 50, 50];
  var legalLabel =
    legalPct === 100
      ? "Conforme"
      : legalPct >= 67
        ? "Partiellement conforme"
        : "Non conforme";

  fc(legalColor[0], legalColor[1], legalColor[2]);
  doc.roundedRect(M, y, W, 16, 2, 2, "F");
  tc(255, 255, 255);
  bold(10);
  txt("Statut legal RGAA : " + legalLabel, M + 6, y + 7);
  normal(8.5);
  txt(
    rgaaScore.ok +
      "/" +
      rgaaScore.total +
      " criteres legaux respectes" +
      (!rgaa.hasMention || !rgaa.hasDeclarationLink
        ? "   —   Risque d'amende jusqu'a 25 000 EUR"
        : "   —   Aucun risque legal immediat"),
    M + 6,
    y + 13,
  );
  y += 22;

  // ── Obligations légales ──
  titreSection("Obligations legales RGAA");

  var checks = [
    {
      ok: rgaa.hasMention,
      label: "Mention d'accessibilite en page d'accueil",
      detail: rgaa.hasMention
        ? "Conforme"
        : "Non conforme — amende possible jusqu'a 25 000 EUR",
    },
    {
      ok: rgaa.hasDeclarationLink,
      label: "Declaration d'accessibilite publiee",
      detail: rgaa.hasDeclarationLink
        ? "Conforme"
        : "Non conforme — document obligatoire absent",
    },
    {
      ok: !!rgaa.htmlLang,
      label: "Langue de la page declaree",
      detail: rgaa.htmlLang
        ? "Conforme (" + ascii(rgaa.htmlLang) + ")"
        : "Non conforme — attribut lang manquant",
    },
    {
      ok: rgaa.h1Count === 1,
      label: "Titre principal de page (H1)",
      detail:
        rgaa.h1Count === 1
          ? "Conforme"
          : rgaa.h1Count === 0
            ? "Non conforme — aucun titre H1"
            : "Non conforme — " + rgaa.h1Count + " titres H1 (1 attendu)",
    },
    {
      ok: rgaa.imagesWithoutAlt === 0,
      label: "Textes alternatifs sur les images",
      detail:
        rgaa.imagesWithoutAlt === 0
          ? "Conforme"
          : "Non conforme — " +
            rgaa.imagesWithoutAlt +
            " image(s) sans description",
    },
    {
      ok: rgaa.inputsWithoutLabel === 0,
      label: "Etiquettes des champs de formulaire",
      detail:
        rgaa.inputsWithoutLabel === 0
          ? "Conforme"
          : "Non conforme — " +
            rgaa.inputsWithoutLabel +
            " champ(s) sans etiquette",
    },
  ];

  checks.forEach(function (c) {
    checkPage(12);
    fc(c.ok ? 240 : 255, c.ok ? 250 : 242, c.ok ? 245 : 242);
    doc.roundedRect(M, y, W, 10, 1, 1, "F");
    fc(c.ok ? 30 : 210, c.ok ? 160 : 50, c.ok ? 100 : 50);
    doc.rect(M, y, 3, 10, "F");
    tc(20, 20, 35);
    bold(8.5);
    txt(c.label, M + 7, y + 4.5);
    normal(8);
    tc(c.ok ? 30 : 210, c.ok ? 160 : 50, c.ok ? 100 : 50);
    txt(c.detail, M + 7, y + 9);
    y += 13;
  });

  // ── Problèmes détectés ──
  if (violations.length > 0) {
    titreSection("Problemes detectes (" + violations.length + ")");

    violations.forEach(function (v) {
      var t = traduire(v);
      var nomFR = ascii(t.nomFR);
      var explication = ascii(t.explication);
      var lignes = doc.splitTextToSize(explication, W - 12);
      var hBloc = 16 + lignes.length * 4.5 + 4;
      checkPage(hBloc + 2);

      var bgColor =
        v.impact === "critical"
          ? [255, 245, 245]
          : v.impact === "serious"
            ? [255, 248, 240]
            : v.impact === "moderate"
              ? [255, 252, 235]
              : [240, 252, 246];
      var bdColor =
        v.impact === "critical"
          ? [210, 50, 50]
          : v.impact === "serious"
            ? [210, 110, 30]
            : v.impact === "moderate"
              ? [160, 120, 10]
              : [30, 160, 100];

      fc(bgColor[0], bgColor[1], bgColor[2]);
      doc.roundedRect(M, y, W, hBloc, 1, 1, "F");
      fc(bdColor[0], bdColor[1], bdColor[2]);
      doc.rect(M, y, 3, hBloc, "F");

      tc(20, 20, 35);
      bold(9.5);
      txt(nomFR, M + 7, y + 7);
      tc(100, 100, 115);
      normal(7.5);
      txt(
        v.count +
          " element(s)   Priorite : " +
          ascii(niveauxFR[v.impact] || v.impact),
        M + 7,
        y + 12,
      );
      y += 16;
      tc(60, 60, 75);
      normal(8);
      lignes.forEach(function (l) {
        txt(l, M + 7, y);
        y += 4.5;
      });
      y += 6;
    });
  }

  // ══════════════════════════════════════
  // PAGE DEVIS
  // ══════════════════════════════════════
  doc.addPage();
  y = 20;

  fc(30, 90, 200);
  doc.rect(0, 0, 6, 297, "F");
  fc(247, 247, 250);
  doc.rect(6, 0, 204, 40, "F");

  tc(30, 90, 200);
  bold(15);
  txt("PRE-DEVIS DE MISE EN CONFORMITE", M, 14);
  tc(100, 100, 115);
  normal(8.5);
  txt("Etabli pour : " + siteName + "   —   " + ascii(date), M, 22);

  // Infos prestataire sur le devis aussi
  tc(100, 100, 115);
  normal(7.5);
  txt(ME.nom, 210 - M, 14, { align: "right" });
  txt(ME.email, 210 - M, 19, { align: "right" });
  txt("SIRET : " + ME.siret, 210 - M, 24, { align: "right" });

  y = 48;

  var devis = calculerDevis(data);
  var lignesDevis = devis.lignes;
  var totalOneshot = devis.totalOneshot;
  var delaiMax = devis.delaiMax;

  if (lignesDevis.length === 0) {
    tc(30, 160, 100);
    bold(11);
    txt("Aucune correction necessaire — site conforme.", M, y);
    y += 20;
  } else {
    titreSection("Corrections one-shot — Mise en conformite complete");

    // En-tête tableau
    fc(30, 90, 200);
    doc.rect(M, y, W, 8, "F");
    tc(255, 255, 255);
    bold(8);
    txt("Intervention", M + 3, y + 5.5);
    txt("Delai", M + W - 40, y + 5.5);
    txt("Prix HT", M + W - 16, y + 5.5);
    y += 8;

    var pair = false;
    lignesDevis.forEach(function (l) {
      checkPage(9);
      if (pair) {
        fc(247, 247, 250);
        doc.rect(M, y, W, 8, "F");
      }
      pair = !pair;
      tc(20, 20, 35);
      normal(8.5);
      var labelCourt = doc.splitTextToSize(ascii(l.label), W - 60);
      txt(labelCourt[0], M + 3, y + 5);
      tc(100, 100, 115);
      txt(ascii(l.delai), M + W - 40, y + 5);
      tc(20, 20, 35);
      bold(8.5);
      txt(l.oneshot + " EUR", M + W - 16, y + 5);
      y += 8;
    });

    // Total
    checkPage(12);
    fc(20, 20, 35);
    doc.rect(M, y, W, 10, "F");
    tc(255, 255, 255);
    bold(10);
    txt("TOTAL CORRECTION ONE-SHOT", M + 3, y + 7);
    txt(totalOneshot + " EUR HT", M + W - 4, y + 7, { align: "right" });
    y += 14;

    // Délai
    checkPage(10);
    fc(235, 242, 255);
    doc.roundedRect(M, y, W, 10, 2, 2, "F");
    tc(30, 90, 200);
    bold(8.5);
    txt(
      "Delai d'intervention estime : " + delaiMax + " jours ouvres",
      M + 4,
      y + 6.5,
    );
    y += 16;

    // Maintenance
    titreSection("Maintenance mensuelle — Conformite dans la duree");
    var maintItems = [
      "Surveillance continue de l'accessibilite du site",
      "Corrections des nouveaux problemes detectes chaque mois",
      "Rapport mensuel de conformite envoye par email",
      "Mise a jour en cas d'evolution du RGAA",
    ];
    maintItems.forEach(function (desc) {
      checkPage(7);
      fc(30, 160, 100);
      doc.circle(M + 3, y + 3, 1.5, "F");
      tc(20, 20, 35);
      normal(8.5);
      txt(desc, M + 8, y + 4.5);
      y += 7;
    });
    y += 4;

    checkPage(14);
    fc(30, 160, 100);
    doc.roundedRect(M, y, W, 12, 2, 2, "F");
    tc(255, 255, 255);
    bold(11);
    txt("Maintenance mensuelle", M + 4, y + 8);
    txt(MAINTENANCE_MENSUELLE + " EUR HT / mois", M + W - 4, y + 8, {
      align: "right",
    });
    y += 18;

    // Audit annuel
    titreSection("Audit annuel de suivi");
    var auditDesc =
      "Un audit complet annuel permet de verifier la conformite globale du site, d'identifier les nouvelles non-conformites et de fournir un rapport detaille avec plan d'action.";
    var auditLignes = doc.splitTextToSize(auditDesc, W);
    checkPage(auditLignes.length * 4.5 + 20);
    tc(60, 60, 75);
    normal(8.5);
    auditLignes.forEach(function (l) {
      txt(l, M, y);
      y += 4.5;
    });
    y += 6;

    fc(235, 242, 255);
    doc.roundedRect(M, y, W, 12, 2, 2, "F");
    tc(30, 90, 200);
    bold(11);
    txt("Audit annuel de conformite RGAA", M + 4, y + 8);
    txt(AUDIT_ANNUEL + " EUR HT", M + W - 4, y + 8, { align: "right" });
    y += 18;

    // Récapitulatif
    titreSection("Recapitulatif de l'offre complete");
    var offres = [
      {
        label: "Correction one-shot (mise en conformite immediate)",
        prix: totalOneshot + " EUR HT",
        note: "Delai : " + delaiMax + " jours",
        hl: false,
      },
      {
        label: "Maintenance mensuelle (conformite dans la duree)",
        prix: MAINTENANCE_MENSUELLE + " EUR HT/mois",
        note: "Sans engagement",
        hl: false,
      },
      {
        label: "Audit annuel de suivi",
        prix: AUDIT_ANNUEL + " EUR HT/an",
        note: "Rapport + plan d'action",
        hl: false,
      },
      {
        label: "Pack complet (one-shot + maintenance 12 mois)",
        prix: totalOneshot + MAINTENANCE_MENSUELLE * 12 + " EUR HT",
        note: "Meilleure offre",
        hl: true,
      },
    ];

    offres.forEach(function (o) {
      checkPage(14);
      if (o.hl) {
        fc(30, 90, 200);
        doc.roundedRect(M, y, W, 12, 2, 2, "F");
        tc(255, 255, 255);
      } else {
        fc(247, 247, 250);
        doc.roundedRect(M, y, W, 12, 2, 2, "F");
        tc(20, 20, 35);
      }
      bold(9);
      txt(o.label, M + 4, y + 5.5);
      normal(7.5);
      if (o.hl) tc(200, 220, 255);
      else tc(100, 100, 115);
      txt(o.note, M + 4, y + 10);
      bold(10);
      if (o.hl) tc(255, 255, 255);
      else tc(30, 90, 200);
      txt(o.prix, M + W - 4, y + 7, { align: "right" });
      y += 14;
    });
  }

  // Note légale
  checkPage(20);
  y += 6;
  dc(220, 220, 228);
  doc.setLineWidth(0.3);
  doc.line(M, y, 210 - M, y);
  y += 6;
  tc(130, 130, 145);
  normal(7.5);
  var note =
    "Ce pre-devis est etabli sur la base d'une analyse automatique et est donne a titre indicatif. Les prix definitifs seront confirmes apres audit manuel complet. TVA en sus. Devis valable 30 jours.";
  var noteLignes = doc.splitTextToSize(note, W);
  noteLignes.forEach(function (l) {
    txt(l, M, y);
    y += 4;
  });

  // ── Pied de page sur TOUTES les pages (appelé une seule fois) ──
  ajouterPiedDePages();

  // ── Sauvegarde ──
  var domaine = ascii(url)
    .replace(/https?:\/\//, "")
    .replace(/[\/\?#]/g, "_")
    .slice(0, 40);
  doc.save(
    "audit-rgaa-" +
      domaine +
      "-" +
      new Date().toISOString().slice(0, 10) +
      ".pdf",
  );
}

// ══════════════════════════════════════════════════════
// ─── Génération de l'email de prospection ───
// ══════════════════════════════════════════════════════
function genererEmail() {
  if (!derniersResultats) return;

  var data = derniersResultats;
  var url = data.url;
  var siteName = data.siteName || url;
  var score = data.score;
  var rgaa = data.rgaa;
  var rgaaScore = data.rgaaScore || { ok: 0, total: 6 };
  var violations = data.violations;
  var devis = calculerDevis(data);

  // Domaine propre
  var domaine = url.replace(/https?:\/\//, "").replace(/\/$/, "");

  // Statut légal
  var statutLegal =
    rgaaScore.ok === rgaaScore.total
      ? "conforme"
      : rgaaScore.ok >= 4
        ? "partiellement conforme"
        : "non conforme";

  // 2 premiers problèmes prioritaires
  var problemesTexte = "";
  var prioritaires = violations
    .filter(function (v) {
      return v.impact === "critical" || v.impact === "serious";
    })
    .slice(0, 2);

  if (prioritaires.length > 0) {
    problemesTexte =
      "\nJ'ai identifié " +
      prioritaires.length +
      " problème(s) prioritaire(s) :\n";
    prioritaires.forEach(function (v) {
      var t = traduire(v);
      problemesTexte +=
        "- " +
        t.nomFR +
        " (" +
        v.count +
        " élément(s), priorité : " +
        (niveauxFR[v.impact] || v.impact) +
        ")\n";
    });
  }

  // Manquements légaux
  var manquements = [];
  if (!rgaa.hasMention) manquements.push("l'absence de mention RGAA");
  if (!rgaa.hasDeclarationLink)
    manquements.push("l'absence de déclaration d'accessibilité");
  if (!rgaa.htmlLang) manquements.push("la langue non déclarée");
  if (rgaa.h1Count !== 1)
    manquements.push("la structure des titres incorrecte");

  var manquementsTexte =
    manquements.length > 0
      ? "En particulier, " +
        manquements.join(" et ") +
        " expose" +
        (manquements.length > 1 ? "nt" : "") +
        " votre structure à une amende pouvant atteindre 25 000 €."
      : "";

  var sujet = "Site " + domaine + " — non-conformité RGAA détectée";

  var corps =
    "Bonjour,\n\n" +
    "Je me permets de vous contacter car j'ai réalisé un audit d'accessibilité numérique de votre site " +
    domaine +
    ".\n\n" +
    "Votre site obtient un bon score technique (" +
    score +
    "/100), mais il est juridiquement " +
    statutLegal +
    " aux obligations RGAA (" +
    rgaaScore.ok +
    "/" +
    rgaaScore.total +
    " critères légaux respectés). " +
    manquementsTexte +
    problemesTexte +
    "\n" +
    "Vous trouverez en pièce jointe le rapport complet avec un pré-devis de mise en conformité (" +
    devis.totalOneshot +
    " € HT, délai estimé : " +
    devis.delaiMax +
    " jour(s)).\n\n" +
    "Je reste disponible pour en discuter si vous le souhaitez.\n\n" +
    "Cordialement,";

  // Afficher la modale email
  afficherModaleEmail(sujet, corps);
}

function afficherModaleEmail(sujet, corps) {
  // Supprimer une modale existante
  var existing = document.getElementById("emailModal");
  if (existing) existing.remove();

  var modal = document.createElement("div");
  modal.id = "emailModal";
  modal.style.cssText =
    "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);z-index:1000;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;";

  modal.innerHTML =
    '<div style="background:#141418;border:1px solid #2a2a35;border-radius:16px;padding:28px;width:100%;max-width:680px;max-height:90vh;overflow-y:auto;">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">' +
    '<div style="font-family:Syne,sans-serif;font-size:16px;font-weight:700;color:#e8e8f0;">Email de prospection</div>' +
    '<button onclick="document.getElementById(\'emailModal\').remove()" style="background:none;border:none;color:#6b6b80;font-size:20px;cursor:pointer;">✕</button>' +
    "</div>" +
    '<div style="margin-bottom:14px;">' +
    '<label style="font-family:DM Mono,monospace;font-size:11px;color:#6b6b80;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">Destinataire</label>' +
    '<input id="emailTo" type="email" placeholder="contact@exemple.fr" style="width:100%;background:#1c1c22;border:1px solid #2a2a35;border-radius:8px;padding:10px 14px;color:#e8e8f0;font-family:DM Mono,monospace;font-size:13px;outline:none;box-sizing:border-box;">' +
    "</div>" +
    '<div style="margin-bottom:14px;">' +
    '<label style="font-family:DM Mono,monospace;font-size:11px;color:#6b6b80;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">Sujet</label>' +
    '<input id="emailSubject" type="text" value="' +
    sujet.replace(/"/g, "&quot;") +
    '" style="width:100%;background:#1c1c22;border:1px solid #2a2a35;border-radius:8px;padding:10px 14px;color:#e8e8f0;font-family:DM Mono,monospace;font-size:13px;outline:none;box-sizing:border-box;">' +
    "</div>" +
    '<div style="margin-bottom:20px;">' +
    '<label style="font-family:DM Mono,monospace;font-size:11px;color:#6b6b80;text-transform:uppercase;letter-spacing:1px;display:block;margin-bottom:6px;">Corps de l\'email</label>' +
    '<textarea id="emailBody" rows="14" style="width:100%;background:#1c1c22;border:1px solid #2a2a35;border-radius:8px;padding:10px 14px;color:#e8e8f0;font-family:DM Mono,monospace;font-size:12px;outline:none;resize:vertical;box-sizing:border-box;line-height:1.6;">' +
    corps +
    "</textarea>" +
    "</div>" +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
    '<button onclick="ouvrirDansMail()" style="background:#6dffb3;color:#000;border:none;padding:12px 22px;border-radius:8px;font-family:Syne,sans-serif;font-weight:700;font-size:14px;cursor:pointer;flex:1;">Ouvrir dans ma messagerie →</button>' +
    '<button onclick="copierEmail()" style="background:transparent;border:1px solid #2a2a35;color:#e8e8f0;padding:12px 22px;border-radius:8px;font-family:Syne,sans-serif;font-weight:700;font-size:14px;cursor:pointer;">Copier le texte</button>' +
    "</div>" +
    "<p style=\"font-family:DM Mono,monospace;font-size:11px;color:#6b6b80;margin-top:12px;line-height:1.5;\">💡 N'oublie pas d'attacher le PDF du rapport avant d'envoyer !</p>" +
    "</div>";

  document.body.appendChild(modal);

  // Fermer en cliquant en dehors
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.remove();
  });
}

function ouvrirDansMail() {
  var to = document.getElementById("emailTo").value;
  var subject = encodeURIComponent(
    document.getElementById("emailSubject").value,
  );
  var body = encodeURIComponent(document.getElementById("emailBody").value);
  window.location.href =
    "mailto:" + to + "?subject=" + subject + "&body=" + body;
}

function copierEmail() {
  var sujet = document.getElementById("emailSubject").value;
  var corps = document.getElementById("emailBody").value;
  var texte = "Sujet : " + sujet + "\n\n" + corps;
  navigator.clipboard.writeText(texte).then(function () {
    var btn = document.querySelector("#emailModal button:last-of-type");
    if (btn) {
      btn.textContent = "✓ Copié !";
      setTimeout(function () {
        btn.textContent = "Copier le texte";
      }, 2000);
    }
  });
}
