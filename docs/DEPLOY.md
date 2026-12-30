# Publish Bug Hop

The game is served from the root of `main`. No build, package install, environment variables or custom workflow are needed. Hosting is up to the repository owner.

**Live address**

[https://khushalvardhanneeli.github.io/bug-hop/](https://khushalvardhanneeli.github.io/bug-hop/)

This is the default project URL for the verified Git remote `KhushalVardhanNeeli/bug-hop`. If your account uses a custom Pages domain, check the address displayed by GitHub.

## Repository description

Only the owner should change these settings. Open [Bug Hop](https://github.com/KhushalVardhanNeeli/bug-hop),
select the gear beside **About** and check **Website** against
`https://khushalvardhanneeli.github.io/bug-hop/`. Use the description below
and add the topics `game`, `pixel-art`, `canvas` and `javascript`. Select
**Save changes**.

> Bug Hop is a Canvas endless runner with a lantern character, fireflies and procedural art and sound.

## GitHub Pages on GitHub Free

### Make the repository public

Read the [history review](LEGAL.md#pre-publish-history-scan) first. The public repository will expose the full commit history and attribution. To keep Git history private, skip these steps and use the Cloudflare option below.

1. Open [KhushalVardhanNeeli/bug-hop](https://github.com/KhushalVardhanNeeli/bug-hop) as the owner.
2. Click **Settings**. If hidden, open the repository tab overflow menu. Select **General**.
3. Scroll to **Danger Zone**. Beside **Change repository visibility**, click **Change visibility**.
4. Select **Make public**. Verify the repository name and confirm the intended change.
5. Read the warning and click **I have read and understand these effects**. Click **Make this repository public** and complete any identity check.

See GitHub's [visibility instructions and consequences](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility).

### Enable Pages

1. In the same repository, click **Settings**. In the sidebar under **Code and automation**, choose **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Under **Branch**, choose `main`. In the adjacent folder menu choose `/ (root)`. Click **Save**.
4. Open **Actions** and wait for the Pages deployment to pass. Return to **Settings → Pages** and click **Visit site**.
5. Open the published address in a private browser window. Check that the lantern appears, the first key or tap starts the game, and you can jump, mute and retry. Check **Developer Tools → Console** for errors. The network requests for the game modules should stay under `/bug-hop/src/`.
6. Test the [README play link](../README.md) and [embedded view](https://khushalvardhanneeli.github.io/bug-hop/?embed=1). Only the standalone page should show the footer.

## Troubleshooting a 404

Older project links can return 404 after a repository rename. Update bookmarks,
preview links and iframe sources to use `/bug-hop/`. Preserve `?embed=1` on the iframe.

If [Bug Hop](https://khushalvardhanneeli.github.io/bug-hop/) returns a 404, check these four things.

- **Visibility.** On GitHub Free, the repository must be public. If it is private, review the [visibility steps](#make-the-repository-public) or use the Cloudflare option below.
- **Pages source.** Under **Settings → Pages → Deploy from a branch**, select `main` and `/ (root)`, then **Save**. This folder contains `index.html` and `.nojekyll`.
- **First deployment.** Check **Actions**. If the Pages run is still in progress, wait a few minutes and refresh once it succeeds.
- **Capitalization.** Paths are case-sensitive. Use the lowercase path `/bug-hop/`, including the trailing slash.

See [GitHub’s 404 guide](https://docs.github.com/en/pages/getting-started-with-github-pages/troubleshooting-404-errors-for-github-pages-sites) for further checks.

## Cloudflare Pages with private Git history

The GitHub repository can stay private. The deployed site is public by default. Publishing the root also serves files such as source modules, tests and documentation. Keep private material out of that directory.

1. Sign in at [Cloudflare](https://dash.cloudflare.com/). Choose **Workers & Pages → Create application**. Follow **Get started** or **Continue to Pages** at the bottom to open **Pages**.
2. Select **Import an existing Git repository → GitHub**. Authorize the integration if prompted. Limit repository access to `KhushalVardhanNeeli/bug-hop`.
3. Select the repository and choose **Begin setup**. Pick a project name, set the production branch to `main` and choose **None** for framework preset.
4. Leave **Build command** blank, set **Build output directory** to `/` and leave **Root directory** at its repository default.
5. Click **Save and Deploy**. Test the assigned `pages.dev` address and use that link in the README.

See Cloudflare's [Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/) and [GitHub authorization steps](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/).
