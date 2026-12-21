import { api } from "./auth.js"
import { initSelection } from "./geral.js";

let allIngredients = []
let ingredientCategories = {}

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

        allIngredients = names
        ingredientCategories = await loadCategories()

        divCards.replaceChildren(...names.map(createCard))

        if (filterContainer) {
            initSelection(filterContainer)
            filterContainer.addEventListener("click", () => {
                renderFiltered(divCards, filterContainer)
            })
        }
    } catch (error) {
        console.error("Error loading ingredients:", error)
        divCards.textContent = "Could not load the ingredients."
    }
}

function renderFiltered(divCards, filterContainer) {
    const selected = [...filterContainer.querySelector(".filter.selected")]
        .map(el => el.dataset.category)
        .filter(Boolean)

    if (selected.length === 0 || selected.includes("all")) {
        divCards.replaceChildren(...allIngredients.map(createCard))
        return
    }

    const filtered = allIngredients.filter(name => selected.some(cat => categoriesMap[name] || []).includes(cat))

    if (filtered.length === 0) {
        divCards.textContent = "No ingredients found."
        return
    }

    divCards.replaceChildren(...filtered.map(createCard))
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

async function loadCategories() {
    const response = await fetch("server/db/api/ingredient_categories.json")
    const ingredientCategories = await response.json()
    return ingredientCategories
}

