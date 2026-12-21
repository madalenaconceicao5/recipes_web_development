import { api } from "./auth.js"
import { initSelection } from "./geral.js"
import { ingredientCategories } from "./ingredients_categories.js"

const categories = new Map(
    Object.entries(ingredientCategories).map(([name, list]) => [name.toLowerCase(), list])
)

const IMAGES_URL = "https://www.themealdb.com/images/ingredients/"

export async function showIngredients() {
    const divCards = document.getElementById("cardDivIngredients")
    const filterContainer = document.getElementById("filters")

    try {
        const names = await api("/api/ingredients")
        console.log("Ingredients from /api/ingredients:", names)

        if (names.length === 0) {
            divCards.textContent = "No ingredients found."
            return
        }

        divCards.replaceChildren(...names.map(createCard))

        if (filterContainer) {
            initSelection(filterContainer)
            filterContainer.addEventListener("click", (event) => {
                event.stopPropagation()
                filterCards(divCards, filterContainer)
            })
        }
    } catch (error) {
        console.error("Error loading ingredients:", error)
        divCards.textContent = "Could not load the ingredients."
    }
}

function filterCards(divCards, filterContainer) {
    const selected = [...filterContainer.querySelectorAll(".filter.selected")]
        .map((filter) => filter.textContent)

    for (const card of divCards.querySelectorAll(".cardIngredients")) {
        const cardCategories = categories.get(card.querySelector(".ingredientName").textContent) ?? []
        const visible = selected.length === 0 || selected.some((category) => cardCategories.includes(category))
        card.style.display = visible ? "" : "none"
    }


}

function createCard(name) {
    const card = document.createElement("button")
    card.className = "cardIngredients card skeleton"
    card.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="rings_ingredients">
        <img class="ingredientImage" loading="lazy" alt="ingredientImage">
        <p class="ingredientName"></p>`

    const image = card.querySelector(".ingredientImage")
    image.addEventListener("load", () => card.classList.remove("skeleton"), { once: true })
    image.addEventListener("error", () => {
        image.style.visibility = "hidden"
        card.classList.remove("skeleton")
    }, { once: true })
    image.src = IMAGES_URL + encodeURIComponent(name.replaceAll(" ", "_")) + ".png/large"

    card.querySelector("p").textContent = name
    return card
}
