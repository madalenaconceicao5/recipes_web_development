import { api } from "./auth.js"

const IMAGES_URL = "https://www.themealdb.com/images/ingredients/"

export async function showIngredients() {
    const divCards = document.getElementById("cardDivIngredients")

    try {
        const names = await api("/api/ingredients")
        console.log("Ingredients from /api/ingredients:", names)

        if (names.length === 0) {
            divCards.textContent = "No ingredients found."
            return
        }

        divCards.replaceChildren(...names.map(createCard))
    } catch (error) {
        console.error("Error loading ingredients:", error)
        divCards.textContent = "Could not load the ingredients."
    }
}

function createCard(name) {
    const card = document.createElement("button")
    card.className = "cardIngredients card"
    card.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="rings_ingredients">
        <img class="ingredientImage" loading="lazy" alt="ingredientImage">
        <p class="ingredientName"></p>`

    const image = card.querySelector(".ingredientImage")
    image.onerror = () => { image.style.visibility = "hidden" }
    image.src = IMAGES_URL + encodeURIComponent(name.replaceAll(" ", "_")) + "-medium.png"

    card.querySelector("p").textContent = name
    return card
}
