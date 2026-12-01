<!-- Source: https://coolify.io/docs/applications/sources/github/auto-deploy -->
<!-- Fetched: 2026-12-01 -->

# GitHub Auto Deploy

Source: https://coolify.io/docs/applications/sources/github/auto-deploy

Coolify can deploy a new version of your application whenever you push changes to its GitHub repository.

Choose how GitHub starts the deployment.

**GitHub App**

### Deploy through a GitHub App

Follow [Set up a GitHub App](https://coolify.io/docs/applications/sources/github/app) first.

Coolify sets **Auto deploy** to &#x2A;*Deploy on push (webhooks)** for applications created through a GitHub App. If it is set to **Manual deployments only**:

![Auto Deploy setting for a GitHub App application](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/github-app/1.webp)

1. Open the application.
2. Open **Advanced > Deployment**.
3. Choose &#x2A;*Deploy on push (webhooks)** in **Auto deploy**.
4. Push a commit to the configured branch and confirm that a deployment appears.

**GitHub Actions**

### Deploy through GitHub Actions

Use [GitHub Actions](https://coolify.io/docs/applications/sources/github/actions) when a workflow should run tests, build and publish an image, and then request a Coolify deployment.

**Repository webhook**

### Deploy through a repository webhook

Use this path for a public repository or a private repository connected through a deploy key.

### Enable Auto Deploy

![Auto Deploy setting under Application Advanced configuration](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/webhooks/1.webp)

1. Open the application.
2. Open **Advanced > Deployment**.
3. Choose &#x2A;*Deploy on push (webhooks)** in **Auto deploy**.

### Configure the GitHub webhook secret

![GitHub manual webhook URL and secret fields in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/webhooks/2.webp)

1. Open **Webhooks**.
2. Enter a random **Webhook secret** in the **GitHub** section.
3. Select **Save changes**.
4. Copy the GitHub URL under **Manual Git webhooks**.

> **Warning: Protect the webhook secret**
>
> The secret authenticates webhook deliveries. Store it like a password and use the same value in Coolify and GitHub.

### Add the webhook on GitHub

![Webhooks page in GitHub repository settings](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/webhooks/3.webp)

1. Open the GitHub repository settings.
2. Select **Webhooks**.
3. Select **Add webhook**.

![New GitHub webhook form for Coolify](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/webhooks/4.webp)

4. Paste the Coolify webhook URL into **Payload URL**.
5. Enter the same secret in **Secret**.
6. Keep **Enable SSL verification** selected.
7. Select **Just the push event**.
8. Keep **Active** selected.
9. Select **Add webhook**.

![Active Coolify webhook in GitHub](https://coolify.io/docs/images/applications/ci-cd/github/auto-deploy/webhooks/5.webp)

Push a commit to the configured branch. Confirm that GitHub records a successful webhook delivery and Coolify starts a deployment.
