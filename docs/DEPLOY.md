# Publish Sky Hop

The game is ready to serve from the root of `main`. No build, package install, environment variables or custom workflow are needed. Hosting is up to the repository owner.

**Expected GitHub Pages address**

[https://khushalvardhanneeli.github.io/endless-runner/](https://khushalvardhanneeli.github.io/endless-runner/)

This is the default project URL for the verified Git remote `KhushalVardhanNeeli/endless-runner`. The link is a target until deployment succeeds. If your account uses a custom Pages domain, check the address displayed by GitHub.

## GitHub Pages on GitHub Free

### Make the repository public

Read the [history review](LEGAL.md#pre-publish-history-scan) first. The public repository will expose the full commit history and attribution. To keep Git history private, skip these steps and use the Cloudflare option below.

1. Open [KhushalVardhanNeeli/endless-runner](https://github.com/KhushalVardhanNeeli/endless-runner) as the owner.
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
5. Open the published address in a private browser window. Check that the lantern appears, the first key or tap starts the game, and you can jump, mute and retry. Check **Developer Tools → Console** for errors. The network requests for the game modules should stay under `/endless-runner/src/`.
6. Replace the pending **Play online** line in [README.md](../README.md) with a link to the verified address. Commit the edit to `main`. Subsequent pushes to this branch redeploy automatically.

If you see a 404, check the deployment result and the project path, including the final slash. Confirm the source is the root of `main`, where `index.html` and `.nojekyll` live. See GitHub's [Pages publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Cloudflare Pages with private Git history

The GitHub repository can stay private. The deployed site is public by default. Publishing the root also serves files such as source modules, tests and documentation. Keep private material out of that directory.

1. Sign in at [Cloudflare](https://dash.cloudflare.com/). Choose **Workers & Pages → Create application**. Follow **Get started** or **Continue to Pages** at the bottom to open **Pages**.
2. Select **Import an existing Git repository → GitHub**. Authorize the integration if prompted. Limit repository access to `KhushalVardhanNeeli/endless-runner`.
3. Select the repository and choose **Begin setup**. Pick a project name, set the production branch to `main` and choose **None** for framework preset.
4. Leave **Build command** blank, set **Build output directory** to `/` and leave **Root directory** at its repository default.
5. Click **Save and Deploy**. Test the assigned `pages.dev` address and use that link in the README.

See Cloudflare's [Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/) and [GitHub authorization steps](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/).
