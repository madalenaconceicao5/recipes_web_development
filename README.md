# What2Cook

What2Cook is a recipe finder and meal planner. Choose the ingredients you have, see the recipes that use them, and plan your meals on a calendar.

![What2Cook screenshot](client/webp/what2cook.png)

Project developed for the Web Development course.

## Features

- Sign up and log in.
- Stay logged in between visits (the session is saved in the client).
- Browse the list of ingredients.
- Filter ingredients by category.
- Select the ingredients.
- Browse the list of recipes.
- Open a recipe to see its details and ingredients.
- Personal meal calendar.
- Drag recipes onto the calendar.


## Run the Electron app

Requires [Node.js](https://nodejs.org/) 22.12 or later and [pnpm](https://pnpm.io/installation). Type the following commands in the terminal:

```bash
cd client
pnpm install
pnpm start
```

The app connects automatically to the live server, hosted on the university department's server, so there is no need to start MongoDB or a local server. You must be on the university network or VPN.

## Run MongoDB and the server locally

Requires Node.js 22.12 or later, pnpm and MongoDB.

1. Start MongoDB on port 3333, replacing `/home/admin/db` with your data folder if needed:

```bash
mongod --dbpath /home/admin/db --port 3333
```

2. In another terminal, start the server:

```bash
cd server
npm install
npm run seed
npm start
```

The API runs at `http://localhost:3000` (for example, `http://localhost:3000/api/ingredients`). The seed imports the recipes (replacing any existing ones) and creates a demo account: `what2cook@example.com`, password `what2cook`.

## Live server and API

The Node.js server is hosted on the university department's server: [http://10.17.0.165:3000](http://10.17.0.165:3000). MongoDB and Node.js run in `screen` sessions on a VM on that server.


Routes marked with * require the header `Authorization: Bearer <token>`, using the token returned by login or register.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/register` | Creates an account (`{ email, password }`) |
| POST | `/api/login` | Logs in (`{ email, password }`) |
| GET | `/api/me` * | Returns the logged-in user |
| POST | `/api/logout` | Logs out: ends the session of the token sent, if any (always answers `{ ok: true }`) |
| GET | `/api/ingredients` | Lists all ingredients |
| GET | `/api/ingredient-categories` | Lists ingredient categories |
| GET | `/api/recipes?ingredients=a,b` | Lists recipes that use all the given ingredients (all recipes if omitted) |
| GET | `/api/calendar` * | Lists the user's planned meals |
| PUT | `/api/calendar` * | Adds a recipe to a day (`{ date, mealId }`) |
| DELETE | `/api/calendar?date=…&mealId=…` * | Removes a recipe from a day |


The Electron app calls `/api/recipes` without `ingredients`, so it receives every recipe. It then filters them itself and shows the recipes that use at least one of the selected ingredients.
## Database

MongoDB database `what2cook`, on port 3333.

| Collection | Contents |
|---|---|
| `account` | User accounts (unique email and password hash) |
| `sessions` | Active logins, each linked to an account (only the token hash is stored) |
| `recipes` | Recipes imported from TheMealDB (name, category, origin, image, instructions and ingredients) |
| `calendar` | Planned meals (`userId`, `date`, `mealId`, `name`) |

Ingredients have no collection of their own: `/api/ingredients` takes the distinct ingredient names from `recipes`. Ingredient categories are not in the database either: they come from a static file, `server/db/api/ingredients_categories.js`.

## Who did what

| Student | Work |
|---|---|
| Ana Oliveira | <ul><li>Electron window</li><li>Login/register screen and client authentication</li><li>MongoDB connection and seeding</li><li>Recipe import from TheMealDB</li><li>Recipe cards and pop-up</li><li>Drag and drop, and saving recipes to the calendar</li><li>Animations</li><li>Both students helped each other throughout the project</li></ul> |
| Madalena Conceição | <ul><li>Interface design<li>Page layout and styles for the ingredients and recipes views</li><li>Calendar interface and logic (days, current day and month navigation)</li><li>Ingredient categories and filters</li><li>Recipe selection by ingredients</li><li>Organization of the client and server folders</li><li>Both students helped each other throughout the project</li></ul> |
