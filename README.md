# Todo List

A responsive, accessible todo app built with React. Log in to manage your own todos: add them, edit their titles, mark them complete, and sort, search and filter the list. A profile page shows your progress. Built as the final project of the Code the Dream React course.

## Live Demo

_Not deployed yet. The link will go here once the app is live on Vercel._

## Features

- **Log in** to see your own todos; the Todos and Profile pages are protected and redirect to the login page, then back to where you were going
- **Add, edit and complete todos**, with instant (optimistic) updates that roll back if the server request fails
- **Sort** by date created or title, ascending or descending (sorted on the server)
- **Search as you type**, with a short delay (debounce) so the server isn't called on every keystroke
- **Filter** by All, Active or Completed. The filter and page are stored in the URL, so a filtered view can be bookmarked
- **Pagination** with Previous and Next buttons. A new search, sort or filter returns to the first page
- **Profile page** with total, completed and active counts and the completion percentage
- **Clear feedback**: loading messages, empty-state messages, and plain-language error messages with recovery buttons
- **Keyboard and screen reader friendly**: every control can be reached with Tab and has a visible focus outline and an accessible name
- **Responsive** from small phones (320px) to large desktop screens

## Technologies Used

- **React 19**: function components, hooks (`useState`, `useEffect`, `useReducer`, `useMemo`, `useRef`), a custom hook, and Context for authentication state
- **React Router 8**: client-side routing, protected routes, URL search parameters
- **Vite 8**: development server, dev proxy for the API, and production build
- **CSS Modules** with CSS custom properties (design tokens)
- **ESLint** for code quality
- **Prettier** for consistent code formatting
- **Code the Dream tasks API** as the backend

## Screenshots

| Desktop                                                         | Mobile                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Todos page on a desktop screen](docs/screenshots/desktop.png) | ![Todos page on a phone screen](docs/screenshots/mobile.png) |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) **22.22 or newer** (required by React Router 8)
- npm (comes with Node.js)
- An account on the Code the Dream tasks API. To create one, open the backend URL (the one you put in `.env` in step 3 below) in a browser and choose Register.

### Installation

1. Clone the repository and move into it:
   ```bash
   git clone https://github.com/neghinmadadi/todo-list.git
   cd todo-list
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root with the backend address. Vite's dev server uses it to forward `/api` requests:
   ```
   VITE_TARGET=<backend URL provided by Code the Dream>
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the address Vite prints (http://localhost:3001) and log in.

## Available Scripts

| Command                | What it does                                                                   |
| ---------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`          | Starts the Vite development server with live code updates and the `/api` proxy |
| `npm run build`        | Builds an optimized production version into the `dist` folder                  |
| `npm run preview`      | Serves the production build locally, to check it before deploying              |
| `npm run lint`         | Runs ESLint on the project                                                     |
| `npm run format`       | Formats all files with Prettier                                                |
| `npm run format:check` | Lists files that aren't formatted, without changing them                       |

## Design Decisions

- **CSS Modules for component styles.** Each component keeps its styles in a `.module.css` file right next to it, so everything for one part of the page is easy to find and change together. Those styles stay private to their component, so a change in one place can't accidentally break the look of another.
- **Design tokens in one place.** Colors, spacing, font sizes, radius, shadow and the minimum tap-target height are CSS custom properties in `src/index.css`. Components use the tokens, so a change in one place updates the whole app. It also holds the few base rules every page shares (buttons, form fields, headings, links, focus outline).
- **A calm "soft blue" palette.** A todo app is a tool you look at often, so I chose a light sky-blue background with white cards and a single blue accent. Blue is reserved for the app's frame and for things you can interact with: the title and navigation use a deep navy blue, buttons and links use a medium blue that darkens on hover, and focus outlines use the deep blue. Page headings stay dark so they don't compete with the title or look clickable. The colors come from the Tailwind CSS default color palette (sky, slate, red and green), copied in as plain CSS values. Tailwind itself isn't used in the project.
- **Contrast checked against WCAG AA.** Text meets 4.5:1 and interface elements meet 3:1. Two colors were changed during development because they failed: the error red and the success green, which both became a shade darker.
- **Accessibility built in.** Buttons, text fields and dropdowns are at least 44px tall, and checkboxes are 24px, which meets the WCAG 2.2 AA minimum. `:focus-visible` gives every control a clear keyboard outline. Todo titles are real `<button>` elements (styled to look like text) instead of clickable `<span>`s, so keyboard and screen reader users can edit them. Each checkbox and title has an `aria-label` that names its todo. The add-todo form comes first on the page because adding is the main action and keyboard order follows the page order.
- **One white card for every page.** The card style lives on the shared `<main>` element, so every page, including future ones, gets it automatically.
- **Responsive on any screen size.** Rows of buttons and fields move onto a new line when the screen gets too narrow, so the layout adjusts on its own. The white card always keeps some space around it, from a small phone to a wide monitor, and the app title grows and shrinks gradually with the screen width. Phones get one extra adjustment: on screens narrower than 600px, the card has less padding, and when you edit a todo, the text field gets its own line with the buttons below it.
- **Validation and safe output.** Todo titles are trimmed and capped at 100 characters, and the search and login fields have length limits too. Users see clear, plain-language error messages that say what went wrong and what to do next, while technical details go to the browser console. React escapes all rendered text, and the app never uses `dangerouslySetInnerHTML`. These checks make the app easier to use, but they run in the browser, where they can be bypassed, so they don't replace checks on the server.
- **Empty results are not errors.** The API answers with a 404 error ("No tasks found for user") when nothing matches, for example a search with no results. The app treats that as an empty list and shows a helpful message instead of an error.

## Future Improvements

- Delete todos, and uncheck completed todos (completing is currently one-way)
- Keep users logged in after a page refresh (login state currently lives only in memory)
- Natural sorting for titles that contain numbers ("11" before "100"), which needs a server-side change
- Refresh the Next button right after adding todos past the page limit (it currently updates on the next fetch)
- A shared `ErrorMessage` component to replace the three similar error boxes
- Automated tests with Vitest and React Testing Library
- A light/dark theme switch that follows the system setting by default

## License

This project is licensed under the [MIT License](LICENSE).

## Contact

[GitHub @neghinmadadi](https://github.com/neghinmadadi)
