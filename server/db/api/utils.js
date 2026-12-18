import { recipeSageFetch } from './fetch.js'

const ENDPOINTS = {
    login: '/compat/v2/users/login',
    manifest: '/compat/v2/recipes/getSyncRecipesManifestV1',
    recipesByIds: '/compat/v2/recipes/getRecipesByIds',
}
const LIMIT_IDS = 50

const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 }
const UNITS = ['g', 'kg', 'mg', 'ml', 'l', 'dl', 'cl', 'tsp', 'tbsp', 'cup', 'cups', 'oz', 'lb',
    'pinch', 'clove', 'cloves', 'slice', 'slices', 'can', 'colher', 'colheres',
    'chávena', 'chávenas', 'dente', 'dentes', 'fatia', 'fatias', 'pitada']


export const imageOf = (recipe) => recipe.recipeImages?.[0]?.image?.location ?? ''
export const typeOf = (recipe) => recipe.recipeLabels?.[0]?.label?.title ?? recipe.folder ?? 'main'

export async function loadRecipes(email, password, limit = 50) {
    if (!email || !password) throw new Error('Define RECIPESAGE_EMAIL e RECIPESAGE_PASSWORD')

    const { token } = await recipeSageFetch(ENDPOINTS.login, {
        method: 'POST',
        body: { email, password }
    })

    const manifest = await recipeSageFetch(ENDPOINTS.manifest, { token })
    const ids = manifest.map(([id]) => id).slice(0, limit)

    const recipes = []
    for (let i = 0; i < ids.length; i += LIMIT_IDS) {
        const batch = ids.slice(i, i + LIMIT_IDS)
        recipes.push(...await recipeSageFetch(ENDPOINTS.recipesByIds, { token, ids: batch }))
    }
    return recipes
}

export function getIngredient(line) {
    let text = line.trim().replace(/^[-*•]\s*/, '')
    if (!text || text.endsWith(':')) return null

    let quantity = null
    let unit = null

    const quantityResult = text.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)?\s*([½¼¾⅓⅔])?/)
    if (quantityResult[1] || quantityResult[2]) {
        quantity = getQuantity(quantityResult)
        text = text.slice(quantityResult[0].length).trim()
    }

    const unitResult = text.match(/^(\p{L}+)\.?\s*/u)
    if (unitResult && UNITS.includes(unitResult[1].toLowerCase())) {
        unit = unitResult[1].toLowerCase()
        text = text.slice(unitResult[0].length).replace(/^(de|of)\s+/i, '')
    }

    const name = text.split(',')[0].replace(/\(.*?\)/g, '').trim().toLowerCase()
    return name ? { name, quantity, unit } : null
}

export function getIngredients(text) {
    return (text ?? '').split('\n').map(getIngredient).filter(Boolean)
}

function getQuantity(match) {
    let quantity = 0
    for (const part of (match[1] ?? '').split(/\s+/).filter(Boolean)) {
        if (part.includes('/')) {
            const [numerator, denominator] = part.split('/')
            quantity += numerator / denominator
        } else {
            quantity += Number(part.replace(',', '.'))
        }
    }
    if (match[2]) quantity += FRACTIONS[match[2]]
    return quantity
}