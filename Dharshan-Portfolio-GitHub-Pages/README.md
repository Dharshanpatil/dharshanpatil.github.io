# Dharshan Patil — DevOps & Backend Portfolio

A static engineering portfolio with an interactive terminal launch, animated pipeline illustration, searchable-by-category project case studies, responsive layout, and a technical skills section. No server, database, paid account or build dependencies are required.

## Structure

```text
Dharshan-Portfolio-GitHub-Pages/
├── .github/workflows/deploy.yml    # GitHub Actions CI/CD
├── site/
│   ├── index.html                  # Portfolio content
│   ├── styles.css                  # Layout and animations
│   └── app.js                      # Intro, project filters, case studies and interactions
├── tests/
│   ├── validate_site.py            # Links, assets, element IDs and ARIA references
│   └── intro.test.cjs               # Terminal state transition tests
├── .gitignore
└── README.md
```

Only the `site/` directory is published. The source and tests are separate from the deployment artifact.

## Local preview

Open `site/index.html` in your browser, or use Python's local web server:

```powershell
python -m http.server 8000 --directory site
```

Open http://localhost:8000. Press Enter or click the terminal button to open the portfolio. To stop your local preview, press Ctrl+C in the terminal.

## Personalize before public deployment

Open `site/app.js` and set the `profile` object at the top with your actual professional email, GitHub profile URL, LinkedIn profile URL and a public résumé URL (all optional). Never commit credentials, API keys or other private information. Review the project descriptions and learning roadmap for accuracy. All content in the deployed website is public.

## One-time GitHub Pages setup (Windows PowerShell)

1. Sign in to GitHub and create a new **public** repository named exactly `YOUR_USERNAME.github.io`, replacing `YOUR_USERNAME` with your GitHub username. Do not initialize it with README, .gitignore or license. If that repository already exists, do not overwrite it; use a different project repository such as `portfolio`, which will have a URL like `https://YOUR_USERNAME.github.io/portfolio/`.
2. Extract this ZIP and open PowerShell in the extracted `Dharshan-Portfolio-GitHub-Pages` folder. Confirm you see `.github`, `site` and `tests` with `Get-ChildItem -Force`.
3. If needed, configure your own Git name and email (`git config --global user.name "Your Name"` and `git config --global user.email "YOUR_EMAIL"`). Use a GitHub no-reply email if you prefer not to publish your personal email in commits.
4. Initialize Git, commit the files and push to the new repository:

```powershell
git init -b main
git add .
git commit -m "Initial DevOps portfolio with GitHub Pages CI/CD"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_USERNAME.github.io.git
git push -u origin main
```

GitHub may open a sign-in prompt. Authenticate using Git's normal credential manager; never place passwords or tokens in the repository or command URL.

5. In the repository, open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**.
6. In **Actions**, select **Validate and deploy portfolio** and click **Run workflow** for the `main` branch to ensure the first deployment runs after Pages is configured. A push before the Pages configuration may fail; run it again after completing step 5.
7. Wait for both jobs to turn green, then open **Settings → Pages → Visit site** or the deployment URL displayed on the successful deployment job. Your user site's address is `https://YOUR_USERNAME.github.io/`.

GitHub Pages is available on free accounts with public repositories. Official setup guide:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## CI/CD flow

Push or PR to main → check JavaScript → validate markup and local assets → test terminal intro logic → upload static artifact → deploy (main only).

Pull requests validate changes but do not publish the public portfolio. Deployment uses GitHub's built-in token with Pages and OIDC permissions, not a personal access token. The workflow has been locally checked for source validity, but the first GitHub-hosted deployment requires a real repository and Pages setup.

After deployment, update the portfolio with:

```powershell
git add .
git commit -m "Update portfolio"
git push
```

GitHub Actions automatically validates and publishes new commits to main.

## Local checks

With Python 3 and Node.js installed:

```powershell
python tests/validate_site.py
node --check site/app.js
node tests/intro.test.cjs
```

These automated checks test source structure and interaction logic; they do not replace visual browser testing.
