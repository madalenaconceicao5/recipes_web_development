const API_URL = "https://www.themealdb.com/api/json/v1/1/"

export async function mealDbFetch(path, params = {}) {
    const url = new URL(path, API_URL)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)

    const response = await fetch(url, { headers: { Accept: "application/json" } })
    if (!response.ok) throw new Error(`TheMealDB ${path} -> ${response.status} ${response.statusText}`)
    return response.json()
}

