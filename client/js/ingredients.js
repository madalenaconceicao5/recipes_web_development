import { api } from "./auth.js"

let categories = new Map()
const IMAGES_URL = "https://www.themealdb.com/images/ingredients/"

function resetFiltersToAll(filterContainer) {
    const selectedFilter = filterContainer.querySelectorAll(".filter.selected")
    const allFilter = filterContainer.querySelector('.filter[data-category="all"]')

    for (const filter of selectedFilter) {
        filter.classList.remove("selected")
    }

    if (allFilter) {
        allFilter.classList.add("selected")
    }
}

export async function showIngredients() {
    const filterContainer = document.getElementById("filters")
    const divCards = document.getElementById("cardDivIngredients")

    try {
        if (filterContainer) {
            resetFiltersToAll(filterContainer)
        }

        const [names, ingredientCategories] = await Promise.all([
            api("/api/ingredients"),
            api("/api/ingredient-categories"),
        ])
        console.log("Ingredients from /api/ingredients:", names)
        categories = new Map(
            Object.entries(ingredientCategories).map(([name, list]) => [name.toLowerCase(), list])
        )

        if (names.length === 0) {
            divCards.textContent = "No ingredients found."
            return
        }

        for (const n of names) {
            const card = createCard(n)
            divCards.appendChild(card)
        }

        applyIngredientsFilters()
        filterContainer?.addEventListener("click", () => setTimeout(applyIngredientsFilters))

    } catch (error) {
        console.error("Error loading ingredients:", error)
        divCards.textContent = "Could not load the ingredients."
    }
}

function applyIngredientsFilters() {
    const filterContainer = document.getElementById("filters")
    const divCards = document.getElementById("cardDivIngredients")
    const cards = divCards.querySelectorAll(".card")
    if (!divCards || !filterContainer) return

    const selectedFilters = [...filterContainer.querySelectorAll(".filter.selected")]
        .map((filter) => filter.dataset.category)

    for (const card of cards) {
        const name = card.querySelector(".ingredientName").textContent.trim()
        const category = categories.get(name.toLowerCase()) || []
        const visible = selectedFilters.includes("all") || selectedFilters.some((chosen) => category.includes(chosen))
        card.style.display = visible ? "" : "none"
    }
}

export function ingredientImageUrl(name, size = "large") {
    const imageName = name.trim().split(/\s+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("_")
    return `${IMAGES_URL}${encodeURIComponent(imageName)}.png/${size}`
}

function createCard(name) {
    const card = document.createElement("button")
    card.className = "cardIngredients card skeleton"
    card.innerHTML = `
        <img class="rings" src="webp/rings_ingredients.webp" alt="rings_ingredients">
        <img class="ingredientImage" loading="lazy" alt="">
        <p class="ingredientName"></p>`

    const image = card.querySelector(".ingredientImage")
    image.alt = name
    image.addEventListener("load", () => card.classList.remove("skeleton"), { once: true })
    image.addEventListener("error", () => {
        image.style.visibility = "hidden"
        card.classList.remove("skeleton")
    }, { once: true })

    image.src = ingredientImageUrl(name)

    card.querySelector("p").textContent = name
    return card
}


