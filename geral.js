const filters = document.querySelectorAll(".filter")
const cards = document.querySelectorAll(".card")

for (const filter of filters) {
    filter.addEventListener("click", () => {
        filter.classList.toggle("selected")
    })
}

for (const card of cards) {
    card.addEventListener("click", () => {
        card.classList.toggle("selected")
    })
}