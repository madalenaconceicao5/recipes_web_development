// One listener on the container also covers cards that are added later.
export function initSelection(container, onFilterChange = null) {
    container.addEventListener("click", (event) => {
        const target = event.target.closest(".filter, .card")
        if (!target) return
        target.classList.toggle("selected")

        if (!target.matches(".filter")) return

        const allFilter = container.querySelector('.filter[data-category="all"]')
        const otherFilters = [...container.querySelectorAll(".filter")].filter(
            (el) => el.dataset.category && el.dataset.category !== "all"
        )

        if (target === allFilter) {
            for (const filter of otherFilters) {
                filter.classList.remove("selected")
            }
            allFilter.classList.add("selected")
        } else {
            const hasSelectedOthers = otherFilters.some((el) => el.classList.contains("selected"))

            if (allFilter) {
                allFilter.classList.toggle("selected", !hasSelectedOthers)
            }
        }

        if (typeof onFilterChange === "function") {
            onFilterChange()
        }
    })
}
