import { api } from "./auth.js"
import { ingredientCategories } from "./ingredients_categories.js"

const categories = new Map(
    Object.entries(ingredientCategories).map(([name, list]) => [name.toLowerCase(), list])
)
const IMAGES_URL = "https://www.themealdb.com/images/ingredients/"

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

        for (const n of names) {
            const card = createCard(n)
            divCards.appendChild(card)
        }

        if (!filterContainer) return
        filterContainer.addEventListener("click", (event) => {
            if (!event.target.closest(".filter")) return
            queueMicrotask(() => renderFiltered(divCards, filterContainer))
        })
    } catch (error) {
        console.error("Error loading ingredients:", error)
        divCards.textContent = "Could not load the ingredients."
    }
}

function renderFiltered(divCards, filterContainer) {
    const selectedFilters = filterContainer.querySelectorAll(".filter.selected")
    const selectedCategories = []

    for (const filter of selectedFilters) {
        if (filter.dataset.category) {
            selectedCategories.push(filter.dataset.category)
        }
    }

    const cards = divCards.querySelectorAll(".card")

    for (const card of cards) {
        const name = card.querySelector(".ingredientName").textContent.trim()
        const category = categories.get(name.toLowerCase()) || []

        if (selectedCategories.length === 0 || selectedCategories.includes("all")) {
            card.style.display = ""
        } else {
            let found = false
            for (const chosen of selectedCategories) {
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


