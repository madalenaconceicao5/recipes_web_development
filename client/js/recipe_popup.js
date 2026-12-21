import { ingredientImageUrl } from "./ingredients.js"

const TOTAL_RINGS = 6

const TEMPLATE = `
    <div class="popupBook">
        <section class="popupPage">
            <h2 class="popupName" id="popupName"></h2>
            <div class="popupImageContainer card skeleton">
                <img class="popupImage" alt="">
            </div>
            <p class="popupDescription"></p>
        </section>

        <div class="popupRings" aria-hidden="true">
            ${"<span class='popupRing'></span>".repeat(TOTAL_RINGS)}
        </div>

        <section class="popupPage">
            <h3>Ingredients</h3>
            <ul class="popupIngredients"></ul>
            <h3>Preparation</h3>
            <ol class="popupSteps"></ol>
        </section>
    </div>

    <button class="popupClose" autofocus aria-label="Close">X</button>`

export function openRecipe(recipe, onClose) {
    const popup = document.createElement("dialog")
    popup.className = "recipePopup"
    popup.setAttribute("aria-labelledby", "popupName")
    popup.innerHTML = TEMPLATE

    popup.querySelector(".popupName").textContent = recipe.name
    popup.querySelector(".popupDescription").textContent = describe(recipe)
    popup.querySelector(".popupIngredients").append(...recipe.ingredients.map(createIngredient))
    popup.querySelector(".popupSteps").append(...splitSteps(recipe.instructions).map(createStep))

    const image = popup.querySelector(".popupImage")
    hideOnError(image)
    image.src = recipe.image
    image.alt = recipe.name

    popup.querySelector(".popupClose").addEventListener("click", () => popup.close())
    popup.addEventListener("click", (event) => {
        if (event.target === popup) popup.close() 
    })
    popup.addEventListener("close", () => {
        popup.remove()
        onClose?.()
    })

    document.body.append(popup)
    popup.showModal()
}

// A TheMealDB não tem descrições, por isso usamos a categoria e a origem.
function describe({ category }) {
    return [
        category && `Category: ${category}`
    ].filter(Boolean).join("\n")
}

function createIngredient({ name, measure }) {
    const item = document.createElement("li")
    item.innerHTML = `
        <span class="popupIngredientImage card skeleton">
            <img alt="">
        </span>
        <div>
            <p class="popupIngredientName"></p>
            <p class="popupIngredientAmount"></p>
        </div>`

    const image = item.querySelector("img")
    hideOnError(image)
    image.src = ingredientImageUrl(name, "small")

    item.querySelector(".popupIngredientName").textContent = name
    item.querySelector(".popupIngredientAmount").textContent = measure
    return item
}

function createStep(text) {
    const step = document.createElement("li")
    step.textContent = text
    return step
}

function splitSteps(instructions) {
    const lines = (instructions ?? "")
        .split(/\r?\n/)
        .map((line) => line.trim()
            .replace(/^(?:step\s*\d+|\d+(?:[.)](?!\d)|$))[\s.:)-]*/i, ""))
        .filter(Boolean)

    return lines.length === 1
        ? lines[0].split(/(?<=[.!?])\s+(?=[A-Z])/)
        : lines
}

function hideOnError(image) {
    const skeleton = image.parentElement
    image.addEventListener("load", () => skeleton.classList.remove("skeleton"), { once: true })
    image.addEventListener("error", () => {
        image.style.visibility = "hidden"
        skeleton.classList.remove("skeleton")
    }, { once: true })
}
