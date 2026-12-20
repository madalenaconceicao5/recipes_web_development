// One listener on the container also covers cards that are added later.
export function initSelection(container) {
    container.addEventListener("click", (event) => {
        event.target.closest(".filter, .card")?.classList.toggle("selected")
    })
}
