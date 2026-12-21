import { api } from "./auth.js"
import { openRecipe } from "./recipe_popup.js"

export async function showRecipes(ingredients = []) {
    const divCards = document.getElementById("cardDivRecipes")
    divCards.textContent = "Loading recipes..."

    try {
        //const query = ingredients.length > 0
          //  ? "?ingredients=" + encodeURIComponent(ingredients.join(","))
           // : ""
        //const recipes = await api("/api/recipes" + query)
        const allRecipes = await api("/api/recipes")

        const selected = ingredients.map((i) => i.trim().toLowerCase()).filter(Boolean)
        const recipes = selected.length > 0
            ? allRecipes.filter((recipe) => {
                const recipeIngs = (recipe.ingredients || []).map((i) =>
                    (typeof i === "string" ? i : i?.name || "").trim().toLowerCase()
                )
                return selected.some((ing) => recipeIngs.includes(ing))
            })
            : allRecipes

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
    card.className = "cardRecipes card skeleton"
    card.title = recipe.name
    card.innerHTML = `
        <img class="rings" src="webp/rings_recipes.webp" alt="rings_recipes">
        <img class="recipeImage" loading="lazy" alt="recipeImage">
        <p class="recipeName"></p>`

    const image = card.querySelector(".recipeImage")
    image.addEventListener("load", () => card.classList.remove("skeleton"), { once: true })
    image.addEventListener("error", () => {
        image.style.visibility = "hidden"
        card.classList.remove("skeleton")
    }, { once: true })
    image.src = recipe.image + "/large"
    card.querySelector(".recipeName").textContent = recipe.name

    // o cartão fica selecionado enquanto o pop-up está aberto
    card.addEventListener("click", () =>
        openRecipe(recipe, () => card.classList.remove("selected")))

    card.draggable = true
    card.querySelectorAll("img").forEach((img) => img.draggable = false)

    card.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("text/plain", recipe.mealId)
        event.dataTransfer.effectAllowed = "copy"
    })

    return card
}
