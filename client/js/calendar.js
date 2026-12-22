import { api } from "./auth.js"
import { openRecipe } from "./recipe_popup.js"

const toDateKey = (year, month, day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`

const monthNames = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
]

function createBar(recipe) {
    const bar = document.createElement("div")
    bar.className = "dayRecipe"
    bar.dataset.mealId = recipe.mealId
    bar.title = recipe.name

    const name = document.createElement("span")
    name.textContent = recipe.name

    const remove = document.createElement("button")
    remove.className = "removeRecipe"
    remove.textContent = "×"

    bar.append(name, remove)
    return bar
}

export function initCalendar({ onOpenRecipe } = {}) {
    const monthName = document.getElementById("monthName")
    const monthYear = document.getElementById("monthYear")
    const arrowBack = document.getElementById("arrowBack")
    const arrowFront = document.getElementById("arrowFront")
    const calendarDays = document.getElementById("calendarDays")

    const now = new Date()
    const currentDay = now.getDate()
    const currentMonth = now.getMonth()
    const currentYear = now.getFullYear()

    let month = currentMonth
    let year = currentYear
    let planned = []

    const isCurrentMonth = () => month === currentMonth && year === currentYear

    function updateCalendar() {
        monthName.textContent = monthNames[month]
        monthYear.textContent = year
        arrowBack.style.opacity = isCurrentMonth() ? "0" : "1"

        calendarDays.innerHTML = ""
        const monthTotalDays = new Date(year, month + 1, 0).getDate()
        for (let day = 1; day <= monthTotalDays; day++) {
            const dayDiv = document.createElement("div")
            dayDiv.className = "day"

            const dayOfWeek = new Date(year, month, day).getDay()
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                dayDiv.style.backgroundColor = "var(--selected-card-recipe)"
            }
            if (day === currentDay && isCurrentMonth()) {
                dayDiv.classList.add("current")
            }

            const dayNumber = document.createElement("p")
            dayNumber.className = "number"
            dayNumber.textContent = day

            const date = toDateKey(year, month, day)
            dayDiv.dataset.date = date

            const recipes = document.createElement("div")
            recipes.className = "dayRecipes"
            recipes.append(...planned.filter((entry) => entry.date === date).map(createBar))

            dayDiv.append(recipes, dayNumber)

            calendarDays.appendChild(dayDiv)
        }
    }

    arrowBack.addEventListener("click", () => {
        if (isCurrentMonth()) return
        month--
        if (month < 0) {
            month = 11
            year--
        }
        updateCalendar()
    })

    arrowFront.addEventListener("click", () => {
        month++
        if (month > 11) {
            month = 0
            year++
        }
        updateCalendar()
    })

    calendarDays.addEventListener("dragover", (event) => {
        const day = event.target.closest(".day")
        if (!day) return
        event.preventDefault()
        event.dataTransfer.dropEffect = "copy"
        day.classList.add("dragOver")
    })

    calendarDays.addEventListener("dragleave", (event) => {
        event.target.closest(".day")?.classList.remove("dragOver")
    })

    calendarDays.addEventListener("drop", async (event) => {
        const day = event.target.closest(".day")
        if (!day) return
        event.preventDefault()
        day.classList.remove("dragOver")

        const mealId = event.dataTransfer.getData("text/plain")
        try {
            const saved = await api("/api/calendar", "PUT", { date: day.dataset.date, mealId })
            const repeated = planned.some((entry) =>
                entry.date === saved.date && entry.mealId === saved.mealId)
            if (!repeated) planned.push(saved)
            updateCalendar()
        } catch (error) {
            console.error("Error saving recipe:", error)
        }
    })

    calendarDays.addEventListener("click", async (event) => {
        if (event.target.closest(".removeRecipe")) {
            const { date } = event.target.closest(".day").dataset
            const { mealId } = event.target.closest(".dayRecipe").dataset
            try {
                await api(`/api/calendar?date=${date}&mealId=${mealId}`, "DELETE")
                planned = planned.filter((entry) => entry.date !== date || entry.mealId !== mealId)
                updateCalendar()
            } catch (error) {
                console.error("Error removing recipe:", error)
            }
            return
        }

        const recipeBar = event.target.closest(".dayRecipe")
        if (!recipeBar) return

        const { date } = recipeBar.closest(".day").dataset
        const { mealId } = recipeBar.dataset
        const entry = planned.find((item) => item.date === date && item.mealId === mealId)
        if (!entry) return

        try {
            let recipe = entry
            if (!entry.ingredients) {
                const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(mealId)}`)
                const meal = (await res.json()).meals?.[0]
                if (!meal) return

                const ingredients = []
                for (let i = 1; i <= 20; i++) {
                    const name = meal[`strIngredient${i}`]?.trim()
                    const measure = meal[`strMeasure${i}`]?.trim() || ""
                    if (name) ingredients.push({ name, measure })
                }

                recipe = {
                    name: meal.strMeal,
                    category: meal.strCategory,
                    image: meal.strMealThumb,
                    instructions: meal.strInstructions,
                    ingredients
                }
            }
            openRecipe(recipe)
        } catch (error) {
            console.error("Error opening recipe:", error)
        }
    })

    updateCalendar()
    api("/api/calendar")
        .then((entries) => {
            planned = entries
            updateCalendar()
        })
        .catch((error) => console.error("Error loading calendar:", error))
}
