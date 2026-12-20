const monthNames = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
]

// Called each time the recipes page is shown, because its HTML is created again.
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

            dayDiv.appendChild(dayNumber)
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

    updateCalendar()
}
