import { api } from "./auth.js"

const toDateKey = (year, month, day) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`

const monthNames = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
]

export function initCalendar() {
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
    const planned = new Map()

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

            // ---- INÍCIO DO CÓDIGO NOVO ----
            const date = toDateKey(year, month, day)
            dayDiv.dataset.date = date              // guarda a data no próprio dia

            const recipe = planned.get(date)        // há receita neste dia?
            if (recipe) {
                const image = document.createElement("img")
                image.className = "dayRecipe"
                image.src = recipe.image
                image.alt = recipe.name
                image.title = recipe.name
                image.draggable = false

                const remove = document.createElement("button")
                remove.className = "removeRecipe"
                remove.textContent = "×"
                dayDiv.append(image, remove)
            }
            dayDiv.appendChild(dayNumber)           // a linha antiga passou para aqui
            // ---- FIM DO CÓDIGO NOVO ----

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
        event.preventDefault() // sem isto, o "drop" nunca acontece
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
            planned.set(saved.date, saved)
            updateCalendar()
        } catch (error) {
            console.error("Error saving recipe:", error)
        }
    })

    calendarDays.addEventListener("click", async (event) => {
        if (!event.target.closest(".removeRecipe")) return
        const { date } = event.target.closest(".day").dataset
        try {
            await api("/api/calendar?date=" + date, "DELETE")
            planned.delete(date)
            updateCalendar()
        } catch (error) {
            console.error("Error removing recipe:", error)
        }
    })

    updateCalendar()
    api("/api/calendar")
        .then((entries) => {
            entries.forEach((entry) => planned.set(entry.date, entry))
            updateCalendar()
        })
        .catch((error) => console.error("Error loading calendar:", error))
}
