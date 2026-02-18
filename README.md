# GithubProfileApp

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.1.4.

## Getting Started

After cloning this repository, install dependencies first:

```bash
npm install
```

Then start the app:

```bash
npm start
```

To view a different GitHub profile, update the `username` value in `src/app/core/services/user.service.ts` (default: `shreeramk`).

## Development server

To start a local development server, run:

```bash
npm start
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Add your GitHub token (optional)

To reduce GitHub API rate limiting during local development, add your personal access token in:

`src/environments/environment.development.ts`

```ts
githubToken: 'your_github_token_here'
```

## API Integration

a. **Contribution heatmap (green graph):**
- Contributions are fetched from `https://github-contributions-api.jogruber.de/v4/{username}` (configured in `environment.api.githubContributionsUrl`).
- The graph is rendered using **ECharts** (`ngx-echarts`) as a heatmap in the Contributions feature.
- If the API is unavailable, the UI handles errors and shows a safe fallback state.

b. **User profile info (left panel):**
- Profile data is fetched from GitHub Users API (`https://api.github.com/users/{username}`), including repositories and organizations.
- The left sidebar binds this API data to show avatar, name, bio, followers/following, company, location, email, profile URL, achievements, and organizations.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
npm run ng -- generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
npm run ng -- generate --help
```

## Building

To build the project run:

```bash
npm run build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
npm test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
npm run ng -- e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
