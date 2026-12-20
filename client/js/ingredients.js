import { api } from "./auth.js";

export async function showIngredients() {
    const divCards = document.getElementById("cardDivIngredients");

    try {
        const names = await api("/api/ingredients");

        if (names.length === 0) {
            divCards.textContent = "No ingredients found.";
            return;
        }

        divCards.replaceChildren(...names.map(createCard));
    } catch (error) {
        console.error("Error loading ingredients:", error);
        divCards.textContent = "Could not load the ingredients.";
    }
}

function createCard(nome) {
    const card= document.createElement("button");
    card.className = "cardIngredients card";
    card.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="">
        <p class="ingredientName"></p>`;
    card.querySelector("p").textContent = nome;
    return card;
}
