import { show, logout } from "./auth.js";

const authView = document.getElementById("auth-view");
const mainView = document.getElementById("main-view");

const ingredientsHTML = ` <div id="state">
        <a id="stateRecipes" class="button" href="recipes.html">Recipes</a>
        <a id="stateIngredients" class="button selected" href="ingredients.html">Ingredients</a>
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
                <button class="filterIngredient filter button">all</button>
            </div>
            <div id="results">
                <div id="cardDivIngredients">
                </div>
            </div>
        </div>
        <div id="fade"></div>
        <a id="createRecipesButton" class="button" href="recipes.html">Create recipes</a>
    </div>
    <script src="js/ingredients.js"></script>
    <script src="js/geral.js"></script>`


const recipesHTML = `<div id="state">
        <a id="stateRecipes" class="button selected" href="recipes.html">Recipes</a>
        <a id="stateIngredients" class="button" href="ingredients.html">Ingredients</a>
    </div>

    <div id="mainColumn" style="width: 43vw; padding-right: 0.5vw; border-right: 0.5vw solid var(--logout);">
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
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
                    <button class="cardRecipes card">
                        <img id="rings" src="webp/rings_recipes.webp">
                        <img src="" alt="">
                        <p class="recipeName">name</p>
                    </button>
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
    </div>
    <script src="js/geral.js"></script>
    <script src="js/calendar.js"></script>`

function bindViewEvents() {
    document.getElementById("logout")?.addEventListener("click", () => {
        logout().catch(console.error);
    });

    document.getElementById("createRecipesButton")?.addEventListener("click", (e) => {
        e.preventDefault();
        mountRecipes();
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
    document.title = "Ingredients Page";
    bindViewEvents();
}

function mountRecipes() {
    mainView.innerHTML = recipesHTML;
    document.title = "Recipes Page";
    bindViewEvents();
}

document.addEventListener("auth:success", (event) => {
    authView.hidden = true;
    mainView.hidden = false;
    mountIngredients();
    document.getElementById("welcome").textContent = "Hello, " + event.detail.email + "!";
});

document.addEventListener("auth:logout", () => {
    mainView.hidden = true;
    mainView.innerHTML = "";
    authView.hidden = false;
    show(authView);
});

show(authView);
