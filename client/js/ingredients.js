import { api } from "./auth.js";

export async function mostrarIngredientes() {
    const divCartoes = document.getElementById("cardDivIngredients");

    try {
        const nomes = await api("/api/ingredients");

        if (nomes.length === 0) {
            divCartoes.textContent = "No ingredients found.";
            return;
        }

        divCartoes.replaceChildren(...nomes.map(criarCartao));
    } catch (erro) {
        console.error("Erro ao carregar ingredientes:", erro);
        divCartoes.textContent = "Could not load the ingredients.";
    }
}

function criarCartao(nome) {
    const cartao = document.createElement("button");
    cartao.className = "cardIngredients card";
    cartao.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="">
        <p class="ingredientName"></p>`;
    cartao.querySelector("p").textContent = nome;
    return cartao;
}
