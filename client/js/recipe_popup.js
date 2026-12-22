import { ingredientImageUrl } from "./ingredients.js"

const TOTAL_RINGS = 6

const TEMPLATE = `
	<div class="popupBook">
		<section class="page">
			<h2 class="name" id="name"></h2>
			<div class="imageContainer card skeleton">
				<img class="image" alt="">
			</div>
			<p class="description"></p>
			<button class="removeRecipe" type="button" hidden>Remove recipe from calendar</button>
			<p class="calendarMessage" role="alert" hidden></p>
		</section>

		<div class="popupRings" aria-hidden="true">
			${"<span class='ring'></span>".repeat(TOTAL_RINGS)}
		</div>

		<section class="page">
			<h3>Ingredients</h3>
			<ul class="ingredients"></ul>
			<h3>Preparation</h3>
			<ol class="steps"></ol>
		</section>
	</div>

	<button class="close">X</button>`

export function openRecipe(recipe, onClose, onRemoveFromCalendar) {
	const popup = document.createElement("dialog")
	popup.className = "recipePopup"
	popup.setAttribute("aria-labelledby", "name")
	popup.innerHTML = TEMPLATE

	popup.querySelector(".name").textContent = recipe.name
	popup.querySelector(".description").textContent = describe(recipe)
	popup.querySelector(".ingredients").append(...recipe.ingredients.map(createIngredient))
	popup.querySelector(".steps").append(...splitSteps(recipe.instructions).map(createStep))

	const image = popup.querySelector(".image")
	hideOnError(image)
	image.src = recipe.image
	image.alt = recipe.name

	const removeRecipe = popup.querySelector(".removeRecipe")
	if (onRemoveFromCalendar) {
		removeRecipe.hidden = false
		removeRecipe.addEventListener("click", async () => {
			removeRecipe.disabled = true
			try {
				await onRemoveFromCalendar()
				popup.close()
			} catch (error) {
				console.error("Error removing recipe from calendar:", error)
				removeRecipe.disabled = false
				const message = popup.querySelector(".calendarMessage")
				message.textContent = "Could not remove recipe from calendar."
				message.hidden = false
			}
		})
	}

	popup.querySelector(".close").addEventListener("click", () => popup.close())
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

function describe({ category }) {
	return [
		category && `Category: ${category}`
	].filter(Boolean).join("\n")
}

function createIngredient({ name, measure }) {
	const item = document.createElement("li")
	item.innerHTML = `
		<span class="ingredientImage card skeleton">
			<img alt="">
		</span>
		<div>
			<p class="ingredientName"></p>
			<p class="ingredientAmount"></p>
		</div>`

	const image = item.querySelector("img")
	hideOnError(image)
	image.src = ingredientImageUrl(name, "small")

	item.querySelector(".ingredientName").textContent = name
	item.querySelector(".ingredientAmount").textContent = measure
	return item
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

function createStep(text) {
	const step = document.createElement("li")
	step.textContent = text
	return step
}

function hideOnError(image) {
	const skeleton = image.parentElement
	image.addEventListener("load", () => skeleton.classList.remove("skeleton"), { once: true })
	image.addEventListener("error", () => {
		image.style.visibility = "hidden"
		skeleton.classList.remove("skeleton")
	}, { once: true })
}
