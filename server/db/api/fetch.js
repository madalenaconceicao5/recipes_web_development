const API_URL = "https://api.recipesage.com"

export async function recipeSageFetch(path, { token, method = "GET", body, ids } = {}) {
    const url = new URL(path, API_URL)
    ids?.forEach((id) => url.searchParams.append("ids", id))

    const options = {
        method,
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: body && JSON.stringify(body),
    }
    if (token) options.headers.Authorization = "Bearer " + token

    const response = await fetch(url, options)
    if (!response.ok) {
        const { message } = await response.json().catch(() => ({}))
        throw new Error(`RecipeSage ${path} -> ${response.status}: ${message ?? response.statusText}`)
    }
    return response.json()
}
