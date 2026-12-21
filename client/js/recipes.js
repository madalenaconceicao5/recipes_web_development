import { api } from "./auth.js"

export async function showRecipes(ingredients = []) {
    const divCards = document.getElementById("cardDivRecipes")
    divCards.textContent = "Loading recipes..."

    try {
        const query = ingredients.length > 0
            ? "?ingredients=" + encodeURIComponent(ingredients.join(","))
            : ""
        const recipes = await api("/api/recipes" + query)

        if (recipes.length === 0) {
            divCards.textContent = ingredients.length > 0
                ? "No recipes use all of these ingredients: " + ingredients.join(", ") + "."
                : "No recipes found."
            return
        }

        divCards.replaceChildren(...recipes.map(createCard))
    } catch (error) {
        console.error("Error loading recipes:", error)
        divCards.textContent = "Could not load the recipes."
    }
}

function createCard(recipe) {
    const card = document.createElement("button")
    card.className = "cardRecipes card"
    card.title = recipe.name
    card.innerHTML = `
        <img class="rings" src="webp/rings_recipes.webp" alt="rings_recipes">
        <img class="recipeImage" loading="lazy" alt="recipeImage">
        <p class="recipeName"></p>`

    card.querySelector(".recipeImage").src = recipe.image + "/large"
    card.querySelector(".recipeName").textContent = recipe.name
    return card
}
