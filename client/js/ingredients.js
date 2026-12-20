export async function mostrarIngredientes() {
    const divCartoes = document.getElementById("cardDivIngredients");
    if (!divCartoes) return;

    try {
        const resposta = await fetch("http://10.17.0.165:3000/api/ingredients");
        if (!resposta.ok) {
            throw new Error(`HTTP ${resposta.status}`);
        }

        const dados = await resposta.json();
        const lista = Array.isArray(dados) ? dados : (dados.ingredients ?? []);

        divCartoes.innerHTML = "";

        for (const item of lista) {
            const nome = typeof item === "string" ? item : (item?.name ?? String(item));
            divCartoes.innerHTML += `
                <button class="cardIngredients card">
                    <img class="rings" src="webp/rings_ingredients.webp" alt="">
                    <img src="" alt="">
                    <p class="ingridientName">${nome}</p>
                </button>
            `;
        }
    } catch (erro) {
        console.error("Erro ao carregar ingredientes:", erro);
    }
}

mostrarIngredientes();
