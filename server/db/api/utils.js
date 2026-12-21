import { mealDbFetch } from './fetch.js'

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const MAX_INGREDIENTS = 30   

export async function loadRecipes() {
    const recipes = []
    for (const letter of LETTERS) {
        const { meals } = await mealDbFetch('search.php', { f: letter })
        recipes.push(...(meals ?? []).map(toRecipe))
    }
    return recipes
}

export function toRecipe(meal) {
    const ingredients = []
    for (let i = 1; i <= MAX_INGREDIENTS; i++) {
        const name = meal[`strIngredient${i}`]?.trim().toLowerCase()
        if (name) ingredients.push({ name, measure: meal[`strMeasure${i}`]?.trim() ?? '' })
    }

    return {
        mealId: meal.idMeal,
        name: meal.strMeal,
        category: meal.strCategory,
        area: meal.strArea,
        image: meal.strMealThumb,
        instructions: meal.strInstructions,
        ingredients,
    }
}
