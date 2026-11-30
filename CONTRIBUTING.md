# Contributing

Use Node.js 24 and install dependencies from the lockfile.

```sh
nvm use
npm ci
```

Set `APIKEY` in an ignored `.env` file or in your shell. The webpack
configuration from `@yandex/ymaps3-cli@0.0.25` requires it for the build
and development server. The Jest tests load the Maps JS API. Set `REFERRER`
to a URL allowed for your key. Tests default to `http://ymaps3.localhost/`.

```sh
npm start
```

Run the same checks as the GitHub Actions `build` job before submitting a PR.

```sh
npm run lint
npm run build
npm test
npm pack --dry-run
```

## GitHub Actions

The `build` job runs on pull requests targeting `main` and pushes to `main`.
Configure the repository`s `APIKEY` and `REFERRER` Actions secrets for the
integration checks. For contributions from forks, a maintainer can review
the code and run the full checks on a branch in this repository.

## Releases

Configure an [npm trusted publisher](https://docs.npmjs.com/trusted-publishers/)
for `@yandex/ymaps3-entity-tile-loader`. Select GitHub Actions, owner `yandex`,
repository `ymaps3-entity-tile-loader` and workflow `release.yml`. Leave the
environment blank and allow direct npm publishing.

From a clean, up-to-date `main` with `origin` pointing to this repository,
`npm run bump` increments the patch version, commits `package.json` and
`package-lock.json`, and atomically pushes `main` and the new version tag.
This starts the release workflow.

For a manual release, select a tag whose name matches the version in
`package.json`. Use the version without a `v` prefix and a commit in the
history of `main`. After the checks pass, stable versions go to the `latest`
npm dist-tag and prereleases go to `next`.
