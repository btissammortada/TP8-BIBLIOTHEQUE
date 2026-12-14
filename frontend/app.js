const API_URL = "http://127.0.0.1:8000/api/livres";

let livreEnModification = null;

// ======================================
// 1. AFFICHER TOUS LES LIVRES
// ======================================

async function afficherLivres() {
    const tableau = document.getElementById("livresTable");
    const message = document.getElementById("message");

    try {
        const response = await fetch(API_URL, {
            headers: {
                "Accept": "application/json"
            }
        });

        const resultat = await response.json();

        if (!response.ok) {
            throw new Error(resultat.message || "Erreur de chargement");
        }

        const livres = Array.isArray(resultat)
            ? resultat
            : resultat.data;

        if (!Array.isArray(livres)) {
            throw new Error("Format de réponse API invalide.");
        }

        tableau.innerHTML = "";

        if (livres.length === 0) {
            tableau.innerHTML = `
                <tr>
                    <td colspan="6">Aucun livre disponible.</td>
                </tr>
            `;
            return;
        }

        livres.forEach(livre => {
            tableau.innerHTML += `
                <tr>
                    <td>${livre.id}</td>
                    <td>${livre.titre}</td>
                    <td>${livre.auteur}</td>
                    <td>${livre.prix} DH</td>
                    <td>${livre.quantite}</td>
                    <td>
                        <button type="button"
                            class="btn btn-warning btn-sm"
                            data-id="${livre.id}">
                            Modifier
                        </button>

                        <button type="button"
                            class="btn btn-danger btn-sm"
                            data-delete-id="${livre.id}">
                            Supprimer
                        </button>
                    </td>
                </tr>
            `;
        });

    } catch (error) {
        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;
    }
}

// ======================================
// 2. AJOUTER OU MODIFIER UN LIVRE
// ======================================

document.getElementById("livreForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const livre = {
        titre: document.getElementById("titre").value.trim(),
        auteur: document.getElementById("auteur").value.trim(),
        prix: Number(document.getElementById("prix").value),
        quantite: Number(document.getElementById("quantite").value)
    };

    const message = document.getElementById("message");
    const operation = livreEnModification ? "modifié" : "ajouté";

    try {
        const response = await fetch(
            livreEnModification
                ? `${API_URL}/${livreEnModification}`
                : API_URL,
            {
                method: livreEnModification ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(livre)
            }
        );

        const resultat = await response.json();

        if (!response.ok) {
            const erreurs = resultat.errors
                ? Object.values(resultat.errors).flat().join(" ")
                : resultat.message;

            throw new Error(erreurs || "Erreur d'enregistrement");
        }

        reinitialiserFormulaire();

        await afficherLivres();

        message.innerHTML = `
            <div class="alert alert-success">
                Livre ${operation} avec succès !
            </div>
        `;

    } catch (error) {
        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;
    }
});

// ======================================
// 3. SÉLECTIONNER UN LIVRE À MODIFIER
// ======================================

document.getElementById("livresTable").addEventListener("click", async function(event) {

    const bouton = event.target.closest("button[data-id]");

    if (!bouton) return;

    const id = bouton.dataset.id;
    const message = document.getElementById("message");

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            headers: {
                "Accept": "application/json"
            }
        });

        const resultat = await response.json();

        if (!response.ok) {
            throw new Error(resultat.message || "Livre introuvable");
        }

        const livre = resultat.data || resultat;

        livreEnModification = id;

        document.getElementById("titre").value = livre.titre;
        document.getElementById("auteur").value = livre.auteur;
        document.getElementById("prix").value = livre.prix;
        document.getElementById("quantite").value = livre.quantite;

        document.querySelector("#livreForm button[type='submit']").textContent =
            "Enregistrer les modifications";

        document.getElementById("cancelEdit").classList.remove("d-none");

        message.innerHTML = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (error) {
        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;
    }
});

// ======================================
// 4. ANNULER LA MODIFICATION
// ======================================

document.getElementById("cancelEdit").addEventListener("click", function() {
    reinitialiserFormulaire();
});

function reinitialiserFormulaire() {

    livreEnModification = null;

    document.getElementById("livreForm").reset();

    document.querySelector("#livreForm button[type='submit']").textContent =
        "Ajouter le livre";

    document.getElementById("cancelEdit").classList.add("d-none");
}

// ======================================
// 5. SUPPRIMER UN LIVRE
// ======================================

document.getElementById("livresTable").addEventListener("click", async function(event) {

    const bouton = event.target.closest("button[data-delete-id]");

    if (!bouton) return;

    const id = bouton.dataset.deleteId;

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer ce livre ?"
    );

    if (!confirmation) return;

    const message = document.getElementById("message");

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const resultat = await response.json();

        if (!response.ok) {
            throw new Error(resultat.message || "Erreur de suppression");
        }

        await afficherLivres();

        message.innerHTML = `
            <div class="alert alert-success">
                Livre supprimé avec succès !
            </div>
        `;

    } catch (error) {
        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;
    }
});

// ======================================
// 6. CHARGEMENT INITIAL
// ======================================

afficherLivres();