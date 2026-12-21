import { api } from "./auth.js"

let allIngredients = []
let ingredientCategories = {}

export async function showIngredients() {
    const filterContainer = document.getElementById("filters")
    const divCards = document.getElementById("cardDivIngredients")

    try {
        const names = await api("/api/ingredients")
        console.log("Ingredients from /api/ingredients:", names)

        if (names.length === 0) {
            divCards.textContent = "No ingredients found."
            return
        }

        allIngredients = names
        for (const n of names) {
            const card = createCard(n)
            divCards.appendChild(card)
        }
        ingredientCategories = await loadCategories()

        if (!filterContainer) return
        if (filterContainer) {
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
    const selected_filters =filterContainer.querySelectorAll(".filter.selected")
    let categories = []

    for (const s of selected_filters) {
        if (s.dataset.category) {
            categories.push(s.dataset.category)
        }
    }

    const cards = divCards.querySelectorAll(".card")

    for (const card of cards) {
        const name = card.querySelector(".ingredientName").textContent.trim()
        const category = ingredientCategories[name] || []

        if (categories.length === 0 || categories.includes("all")) {
            card.style.display = ""
        } else {
            let found = false
            for (const chosen of categories) {
                if (category.includes(chosen)) {
                    found = true
                }
            }
            if (found) {
                card.style.display = ""
            } else {
                card.style.display = "none"
            }

        }
    }
}

function createCard(name) {
    const card = document.createElement("button")
    card.className = "cardIngredients card skeleton"
    card.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="rings_ingredients">
        <p class="ingredientName"></p>`
    card.querySelector("p").textContent = name
    return card
}

async function loadCategories() {
    return api("/api/ingredient-categories")
}

