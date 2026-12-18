// ============================================
// JEU DU PLUS OU MOINS - Version 2
// Interface graphique + niveaux + compteur de coups + mode multijoueur
// ============================================

// ----- Récupération des éléments HTML dont on a besoin -----
const ecranConfiguration = document.getElementById("ecran-configuration");
const ecranJeu = document.getElementById("ecran-jeu");
const ecranVictoire = document.getElementById("ecran-victoire");

const radiosMode = document.querySelectorAll('input[name="mode"]');
const zoneNbJoueurs = document.getElementById("zone-nb-joueurs");
const champNbJoueurs = document.getElementById("nb-joueurs");
const zoneNomsJoueurs = document.getElementById("zone-noms-joueurs");
const boutonDemarrer = document.getElementById("bouton-demarrer");

const borneMinAffichee = document.getElementById("borne-min");
const borneMaxAffichee = document.getElementById("borne-max");
const tourJoueurTexte = document.getElementById("tour-joueur");
const formulaireTentative = document.getElementById("formulaire-tentative");
const saisieNombre = document.getElementById("saisie-nombre");
const indiceTexte = document.getElementById("indice");
const corpsTableauScores = document.getElementById("corps-tableau-scores");

const messageVictoire = document.getElementById("message-victoire");
const boutonRejouer = document.getElementById("bouton-rejouer");

// ----- Les 3 niveaux de difficulté et leur borne maximum -----
const NIVEAUX = {
  facile: 100,
  moyen: 500,
  difficile: 1000,
};

// ----- Etat de la partie en cours -----
// On regroupe toutes les infos de la partie dans un seul objet, plus simple à suivre
let partie = {
  nombreMystere: 0,
  borneMax: 100,
  joueurs: [],       // ex: [{ nom: "Joueur 1", coups: 0 }, ...]
  indexJoueurCourant: 0,
};

// ============================================
// ETAPE 1 : ECRAN DE CONFIGURATION
// ============================================

// Afficher / cacher le choix du nombre de joueurs selon le mode choisi
radiosMode.forEach((radio) => {
  radio.addEventListener("change", mettreAJourZoneJoueurs);
});
champNbJoueurs.addEventListener("input", mettreAJourZoneJoueurs);

function modeSelectionne() {
  return document.querySelector('input[name="mode"]:checked').value;
}

function mettreAJourZoneJoueurs() {
  const mode = modeSelectionne();

  if (mode === "multi") {
    zoneNbJoueurs.classList.remove("cachee");
    genererChampsNoms(Number(champNbJoueurs.value));
  } else {
    zoneNbJoueurs.classList.add("cachee");
    zoneNomsJoueurs.innerHTML = "";
  }
}

// Crée dynamiquement un champ "Nom du joueur X" pour chaque joueur en mode multijoueur
function genererChampsNoms(nombreDeJoueurs) {
  zoneNomsJoueurs.innerHTML = "";

  for (let i = 1; i <= nombreDeJoueurs; i++) {
    const champ = document.createElement("input");
    champ.type = "text";
    champ.placeholder = "Nom du joueur " + i;
    champ.id = "nom-joueur-" + i;
    zoneNomsJoueurs.appendChild(champ);
  }
}

// Clic sur "Démarrer la partie"
boutonDemarrer.addEventListener("click", demarrerPartie);

function demarrerPartie() {
  const niveau = document.querySelector('input[name="niveau"]:checked').value;
  const mode = modeSelectionne();

  partie.borneMax = NIVEAUX[niveau];
  partie.nombreMystere = Math.floor(Math.random() * (partie.borneMax + 1));
  partie.indexJoueurCourant = 0;

  // Construction de la liste des joueurs
  partie.joueurs = [];
  if (mode === "multi") {
    const nombreDeJoueurs = Number(champNbJoueurs.value);
    for (let i = 1; i <= nombreDeJoueurs; i++) {
      const champNom = document.getElementById("nom-joueur-" + i);
      const nomSaisi = champNom.value.trim();
      partie.joueurs.push({ nom: nomSaisi !== "" ? nomSaisi : "Joueur " + i, coups: 0 });
    }
  } else {
    partie.joueurs.push({ nom: "Joueur", coups: 0 });
  }

  // Mise à jour de l'affichage puis passage à l'écran de jeu
  borneMinAffichee.textContent = 0;
  borneMaxAffichee.textContent = partie.borneMax;
  mettreAJourTableauScores();
  mettreAJourTourJoueur();
  indiceTexte.textContent = "";
  saisieNombre.value = "";

  afficherEcran(ecranJeu);
  saisieNombre.focus();
}

// ============================================
// ETAPE 2 : ECRAN DE JEU
// ============================================

formulaireTentative.addEventListener("submit", jouerUnTour);

function jouerUnTour(evenement) {
  evenement.preventDefault(); // empêche le rechargement de la page

  const joueurCourant = partie.joueurs[partie.indexJoueurCourant];
  const nombreJoue = Number(saisieNombre.value);

  joueurCourant.coups++;

  if (nombreJoue === partie.nombreMystere) {
    finDePartie(joueurCourant);
    return;
  }

  if (nombreJoue < partie.nombreMystere) {
    indiceTexte.textContent = "📈 C'est plus !";
  } else {
    indiceTexte.textContent = "📉 C'est moins !";
  }

  mettreAJourTableauScores();
  passerAuJoueurSuivant();

  saisieNombre.value = "";
  saisieNombre.focus();
}

// En solo, il n'y a qu'un joueur donc "suivant" = le même
// En multijoueur, on passe au joueur suivant, et on revient au premier après le dernier
function passerAuJoueurSuivant() {
  partie.indexJoueurCourant = (partie.indexJoueurCourant + 1) % partie.joueurs.length;
  mettreAJourTourJoueur();
}

function mettreAJourTourJoueur() {
  const joueurCourant = partie.joueurs[partie.indexJoueurCourant];
  tourJoueurTexte.textContent =
    partie.joueurs.length > 1 ? "🎮 Au tour de " + joueurCourant.nom : "🎮 " + joueurCourant.nom;
}

function mettreAJourTableauScores() {
  corpsTableauScores.innerHTML = "";
  partie.joueurs.forEach((joueur) => {
    const ligne = document.createElement("tr");
    ligne.innerHTML = "<td>" + joueur.nom + "</td><td>" + joueur.coups + "</td>";
    corpsTableauScores.appendChild(ligne);
  });
}

// ============================================
// ETAPE 3 : ECRAN DE VICTOIRE
// ============================================

function finDePartie(gagnant) {
  const totalCoups = partie.joueurs.reduce((somme, joueur) => somme + joueur.coups, 0);

  messageVictoire.textContent =
    "🏆 " + gagnant.nom + " a trouvé le nombre mystère (" + partie.nombreMystere + ") " +
    "en " + gagnant.coups + " coup(s) ! (Total de la partie : " + totalCoups + " coups)";

  afficherEcran(ecranVictoire);
}

boutonRejouer.addEventListener("click", () => {
  // On revient simplement à l'écran de configuration pour relancer une partie
  afficherEcran(ecranConfiguration);
});

// ============================================
// FONCTION UTILITAIRE : gestion des 3 écrans
// ============================================
function afficherEcran(ecranAAfficher) {
  [ecranConfiguration, ecranJeu, ecranVictoire].forEach((ecran) => {
    ecran.classList.toggle("cachee", ecran !== ecranAAfficher);
  });
}
