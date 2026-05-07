// ══════════════════════════════════════════════════════
// ─── Module Suivi Prospects ───
// ══════════════════════════════════════════════════════

let prospects = [];
let editingProspectId = null;
let dragProspectId = null;

// ─── Persistance localStorage ───
function prospectsLoad() {
  try {
    const raw = localStorage.getItem("audit-rgaa-prospects");
    if (raw) prospects = JSON.parse(raw);
  } catch (e) {
    prospects = [];
  }
  prospectsRender();
}

function prospectsSave() {
  try {
    localStorage.setItem("audit-rgaa-prospects", JSON.stringify(prospects));
  } catch (e) {}
}

function prospectsGenId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ─── Ouvrir / fermer la modale ───
function prospectsOuvrirModal(id) {
  editingProspectId = id || null;
  document.getElementById("p-modal-title").textContent = id
    ? "Modifier le prospect"
    : "Nouveau prospect";

  if (id) {
    const p = prospects.find((x) => x.id === id);
    document.getElementById("p-f-domaine").value = p.domaine;
    document.getElementById("p-f-contact").value = p.contact;
    document.getElementById("p-f-montant").value = p.montant;
    document.getElementById("p-f-statut").value = p.statut;
    document.getElementById("p-f-date").value = p.date;
    document.getElementById("p-f-notes").value = p.notes;
  } else {
    document.getElementById("p-f-domaine").value = "";
    document.getElementById("p-f-contact").value = "";
    document.getElementById("p-f-montant").value = "";
    document.getElementById("p-f-statut").value = "envoi";
    document.getElementById("p-f-date").value = new Date()
      .toISOString()
      .slice(0, 10);
    document.getElementById("p-f-notes").value = "";
  }
  document.getElementById("prospects-modal").style.display = "block";
}

function prospectsfermerModal() {
  document.getElementById("prospects-modal").style.display = "none";
}

// ─── Sauvegarder un prospect ───
function prospectsSauvegarder() {
  const d = {
    id: editingProspectId || prospectsGenId(),
    domaine: document.getElementById("p-f-domaine").value.trim() || "Inconnu",
    contact: document.getElementById("p-f-contact").value.trim(),
    montant: parseInt(document.getElementById("p-f-montant").value) || 0,
    statut: document.getElementById("p-f-statut").value,
    date: document.getElementById("p-f-date").value,
    notes: document.getElementById("p-f-notes").value.trim(),
  };
  if (editingProspectId) {
    const i = prospects.findIndex((x) => x.id === editingProspectId);
    prospects[i] = d;
  } else {
    prospects.push(d);
  }
  prospectsSave();
  prospectsfermerModal();
  prospectsRender();
}

// ─── Supprimer ───
function prospectsSupprimer(id) {
  if (!confirm("Supprimer ce prospect ?")) return;
  prospects = prospects.filter((x) => x.id !== id);
  prospectsSave();
  prospectsRender();
}

// ─── Déplacer vers un autre statut ───
function prospectsDeplacer(id, statut) {
  const p = prospects.find((x) => x.id === id);
  if (p) {
    p.statut = statut;
    prospectsSave();
    prospectsRender();
  }
}

// ─── Drag & Drop ───
function prospectsDragStart(e, id) {
  dragProspectId = id;
  e.dataTransfer.effectAllowed = "move";
}
function prospectsDragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add("p-drag-over");
}
function prospectsDragLeave(e) {
  e.currentTarget.classList.remove("p-drag-over");
}
function prospectsDrop(e, statut) {
  e.preventDefault();
  e.currentTarget.classList.remove("p-drag-over");
  if (dragProspectId) {
    prospectsDeplacer(dragProspectId, statut);
    dragProspectId = null;
  }
}

// ─── Rendu des colonnes ───
function prospectsRender() {
  const cols = ["envoi", "relance", "signe"];
  const labels = { envoi: "→ Relancé", relance: "→ Signé", signe: null };
  const next = { envoi: "relance", relance: "signe", signe: null };

  cols.forEach((col) => {
    const items = prospects.filter((p) => p.statut === col);
    const el = document.getElementById("p-col-" + col);
    const badge = document.getElementById("p-badge-" + col);
    if (!el) return;
    badge.textContent = items.length;

    if (items.length === 0) {
      el.innerHTML =
        '<div class="p-empty">Aucun prospect ici.<br>Glisse une carte ou crée-en une !</div>';
      return;
    }

    el.innerHTML = items
      .map((p) => {
        const montantStr = p.montant
          ? p.montant.toLocaleString("fr-FR") + " € HT"
          : "—";
        const dateStr = p.date
          ? new Date(p.date).toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "short",
            })
          : "";
        const avanceBtn = next[col]
          ? `<button class="p-card-btn" onclick="prospectsDeplacer('${p.id}','${next[col]}')">${labels[col]}</button>`
          : "";
        const notesHtml = p.notes
          ? `<div class="p-card-notes">${p.notes}</div>`
          : "";
        return `<div class="p-card" draggable="true"
          ondragstart="prospectsDragStart(event,'${p.id}')"
          id="p-card-${p.id}">
          <div class="p-card-domain">${p.domaine}</div>
          ${p.contact ? `<div class="p-card-contact">${p.contact}</div>` : ""}
          <div class="p-card-meta">
            <span class="p-card-amount">${montantStr}</span>
            <span class="p-card-date">${dateStr}</span>
          </div>
          ${notesHtml}
          <div class="p-card-actions">
            ${avanceBtn}
            <button class="p-card-btn" onclick="prospectsOuvrirModal('${p.id}')">Modifier</button>
            <button class="p-card-btn p-del" onclick="prospectsSupprimer('${p.id}')">Suppr.</button>
          </div>
        </div>`;
      })
      .join("");
  });

  // Stats
  const ca = prospects
    .filter((p) => p.statut === "signe")
    .reduce((s, p) => s + p.montant, 0);
  const el = (id) => document.getElementById(id);
  if (el("p-cnt-envoi"))
    el("p-cnt-envoi").textContent = prospects.filter(
      (p) => p.statut === "envoi",
    ).length;
  if (el("p-cnt-relance"))
    el("p-cnt-relance").textContent = prospects.filter(
      (p) => p.statut === "relance",
    ).length;
  if (el("p-cnt-signe"))
    el("p-cnt-signe").textContent = prospects.filter(
      (p) => p.statut === "signe",
    ).length;
  if (el("p-cnt-ca"))
    el("p-cnt-ca").textContent = ca.toLocaleString("fr-FR") + " €";
}

// ─── Init : appelé au chargement de la page ───
document.addEventListener("DOMContentLoaded", prospectsLoad);
