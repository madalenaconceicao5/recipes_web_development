const monthName = document.getElementById("monthName")
const monthYear = document.getElementById("monthYear")
const arrowBack = document.getElementById("arrowBack")
const arrowFront = document.getElementById("arrowFront")
const calendarDays = document.getElementById("calendarDays")
const monthNames = [
    "january", "february", "march", "april",
    "may", "june", "july", "august",
    "september", "october", "november", "december"
]
const now = new Date()
const currentDay = now.getDate()
const currentMonth = now.getMonth()
const currentYear = now.getFullYear()

let month = currentMonth
let year = currentYear
let initialMonth
let nextMonth
let monthTotalDays
let daysArray


async function main() {

    function updateCalendar() {
        if (monthName && monthYear) {
            monthName.textContent = monthNames[month]
            monthYear.textContent = year
        }

        initialMonth = new Date(year, month, 1)
        nextMonth = new Date(year, month + 1, 1)
        monthTotalDays = new Date(year, month + 1, 0).getDate()

        daysArray = []
        /*ver se posso ter 2 vezes day neste tipo de iteracao !!!!!!!!!!!!!!!!!!!!!!!!!!!*/
        for (let day = 1; day <= monthTotalDays; day++) {
            daysArray.push(day)
        }

        if (calendarDays) {
            calendarDays.innerHTML = ""
            for (const day of daysArray) {
                const dayDiv = document.createElement("div")
                dayDiv.classList = "day"

                const dayOfWeek = new Date(year, month, day).getDay()
                if (dayOfWeek === 0 || dayOfWeek === 6) {
                    dayDiv.style.backgroundColor = "var(--selected-card-recipe)"
                } else {
                    dayDiv.style.backgroundColor = "transparent"
                }

                const dayNumber = document.createElement("p")
                dayNumber.className = "number"
                dayNumber.textContent = day

                if (day === currentDay && month === currentMonth && year === currentYear) {
                    dayDiv.classList.add("current")
                }

                dayDiv.appendChild(dayNumber)
                calendarDays.appendChild(dayDiv)
            }
        }
        if (month === currentMonth && year === currentYear) {
            arrowBack.style.opacity = "0"
        }
    }

    arrowBack.addEventListener("click", () => {

        if (month === currentMonth && year === currentYear) {
            return
        }

        arrowBack.style.opacity = "1"
        month--
        if (month < 0) {
            month = 11
            year--
        }
        updateCalendar()
    })

    arrowFront.addEventListener("click", () => {
        arrowBack.style.opacity = "100%"
        month++
        if (month > 11) {
            month = 0
            year++
        }
        updateCalendar()
    })

    updateCalendar()
}

main()