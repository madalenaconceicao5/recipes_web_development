import { show, logout } from "./auth.js";
import { showIngredients } from "./ingredients.js";
import { showRecipes } from "./recipes.js";
import { initCalendar } from "./calendar.js";
import { initSelection } from "./geral.js";

const authView = document.getElementById("auth-view");
const mainView = document.getElementById("main-view");

const ingredientsHTML = ` <div id="state">
        <a id="stateRecipes" class="button" href="#">Recipes</a>
        <a id="stateIngredients" class="button selected" href="#">Ingredients</a>
    </div>

    <div id="mainColumn">
        <div id="header">
            <p id="logo">What2Cook</p>
            <div id="user">
                <button id="logout" class="button">Logout</button>
                <img id="userIcon" src="webp/user_icon.webp">
            </div>
        </div>

        <div id="content">
            <h1 id="title">Ingredients</h1>
            <div id="filters">
                <button class="filterIngredient filter button" data-category="all">all</button>
                <button class="filterIngredient filter button" data-category="meat">meat</button>
                <button class="filterIngredient filter button" data-category="fish">fish</button>
                <button class="filterIngredient filter button" data-category="vegetables">vegetables</button>
                <button class="filterIngredient filter button" data-category="fruit">fruit</button>
                <button class="filterIngredient filter button" data-category="dairy products">dairy products</button>
                <button class="filterIngredient filter button" data-category="spices">spices</button>
                <button class="filterIngredient filter button" data-category="proteins">proteins</button>
                <button class="filterIngredient filter button" data-category="sweets">sweets</button>
                <button class="filterIngredient filter button" data-category="carbohydrate">carbohydrate</button>
                <button class="filterIngredient filter button" data-category="vegan">vegan</button>
                <button class="filterIngredient filter button" data-category="cereals">cereals</button>
                <button class="filterIngredient filter button" data-category="fats and oils">fats and oils</button>
                <button class="filterIngredient filter button" data-category="drinks">drinks</button>
                <button class="filterIngredient filter button" data-category="legumes">legumes</button>
            </div>
            <div id="results">
                <div id="cardDivIngredients">
                </div>
            </div>
        </div>
        <div id="fade"></div>
        <a id="createRecipesButton" class="button" href="#">Create recipes</a>
    </div>`;


const recipesHTML = `<div id="state">
        <a id="stateRecipes" class="button selected" href="#">Recipes</a>
        <a id="stateIngredients" class="button" href="#">Ingredients</a>
    </div>

    <div id="mainColumn" style="width: 43vw; padding-right: 0.5vw; border-right: 0.5vw solid var(--button-color);">
        <div id="header">
            <p id="logo">What2Cook</p>
            <div id="user">
                <button id="logout" class="button">Logout</button>
                <img id="userIcon" src="webp/user_icon.webp">
            </div>
        </div>

        <div id="content">
            <h1 id="title">Recipes</h1>
            <div id="filters">
                <button class="filterRecipe filter button">all</button>
            </div>
            <div id="results">
                <div id="cardDivRecipes">
                </div>
            </div>
        </div>

        <div id="fade"></div>
    </div>

    <div id="calendar">
        <div id="calendarHeader" class="button">
            <button id="arrowBack" class="arrow">&lt;</button>
            <p id="monthName"></p>
            <p id="monthYear"></p>
            <button id="arrowFront" class="arrow">&gt;</button>
        </div>
        <div id="calendarDays">
        </div>
    </div>`;

function bindViewEvents() {
    document.getElementById("logout")?.addEventListener("click", () => {
        logout().catch(console.error);
    });

    document.getElementById("createRecipesButton")?.addEventListener("click", (e) => {
        e.preventDefault();
        mountRecipes(selectedIngredients());
    });

    document.getElementById("stateRecipes")?.addEventListener("click", (e) => {
        e.preventDefault();
        mountRecipes();
    });

    document.getElementById("stateIngredients")?.addEventListener("click", (e) => {
        e.preventDefault();
        mountIngredients();
    });
}

function mountIngredients() {
    mainView.innerHTML = ingredientsHTML;
    bindViewEvents();
    showIngredients();
}

function selectedIngredients() {
    return [...document.querySelectorAll(".cardIngredients.selected .ingredientName")]
        .map((name) => name.textContent);
}

function mountRecipes(ingredients = []) {
    mainView.innerHTML = recipesHTML;
    bindViewEvents();
    initCalendar();
    showRecipes(ingredients);
}

document.addEventListener("auth:success", () => {
    authView.hidden = true;
    mainView.hidden = false;
    mountIngredients();
});

document.addEventListener("auth:logout", () => {
    mainView.hidden = true;
    mainView.innerHTML = "";
    authView.hidden = false;
    show(authView);
});

initSelection(mainView);
show(authView);
