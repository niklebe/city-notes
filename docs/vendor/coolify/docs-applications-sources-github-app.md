<!-- Source: https://coolify.io/docs/applications/sources/github/app -->
<!-- Fetched: 2026-12-01 -->

# Set Up a GitHub App

Source: https://coolify.io/docs/applications/sources/github/app

A GitHub App gives Coolify access to one repository, selected repositories, or every repository in a personal account or organization.

Use a GitHub App when you want repository selection, automatic deployments, and pull-request events through one integration. Use a [deploy key](https://coolify.io/docs/applications/sources/deploy-keys) when you cannot install a GitHub App or need read-only access to one repository.

## Choose an installation method

* **Automated installation** uses GitHub's manifest flow to configure the required permissions, webhook, credentials, and callback. Use this method for GitHub.com.
* **Manual installation** requires you to create the app, permissions, events, credentials, private key, and installation yourself. Use it for GitHub Enterprise or a custom permission setup.

Automated installation is recommended because it reduces the number of credentials and settings you must transfer manually.

> **Info: Example values**
>
> The screenshots use these example values:
>
> * **GitHub App name in Coolify:** `GitHub App Tutorial`
> * **GitHub App name on GitHub:** `coolify-github-app-tutorial`
> * **Webhook endpoint:** `https://coolboxy.shadowarcanist.internal`
>
> Replace them with your own name and public Coolify URL.

**Automated installation**

### 1. Create a GitHub App source in Coolify

![Sources page in Coolify with the Add button](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/1.webp)

1. Open **Sources** from the Coolify sidebar.
2. Select **New source > GitHub App**.

![New GitHub App source form in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/2.webp)

3. Enter a name for the source.
4. Enter the GitHub organization name when the app belongs to an organization. Leave **Organization** empty for a personal account.
5. Under **Use this App for**, select **Pull request previews** if you need preview deployments. Select **Continue**.

For self-hosted GitHub Enterprise, expand **Self-hosted / Enterprise GitHub** and enter its HTML URL, API URL, Git user, and Git port.

> **Warning: System-wide access affects every team**
>
> On self-hosted Coolify, **System wide** makes the GitHub App available to every team on the instance. Leave it disabled when only the current team should use the app.
>
> Coolify Cloud does not offer this setting because a source cannot be shared with other Cloud customers.

### 2. Choose automated installation

![GitHub App installation choices and webhook endpoint settings in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/3.webp)

Use the **Automated installation** section.

In **Webhook endpoint**, choose **Use an instance endpoint** and select an **Instance endpoint**. Choose **Use a custom endpoint** and enter **Custom endpoint** when GitHub must call a different public URL, such as a domain exposed through a tunnel.

Enter only the base URL, such as `https://coolify.example.com`. Do not append `/webhooks`.

When the instance has no domain and no public IP, Coolify shows the warning **No public endpoint**, because GitHub cannot send webhooks to the instance. Set the **URL** or the **Instance public IPv4** in **Settings**, or use a custom endpoint.

> **Warning: GitHub must reach the webhook endpoint**
>
> Repository access can work while automatic and preview deployments fail if GitHub cannot reach this endpoint.

![Preview Deployments permission and Register Now button](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/4.webp)

Set **Preview deployment access** to **Read and update pull requests** when Coolify should add deployment information to pull requests. This grants read-and-write access to pull requests.

Keep **GitHub deployments** at **Create GitHub deployments** when GitHub should show each deployment and its status. This grants read-and-write access to deployments. Read [Show deployments on GitHub](https://coolify.io/docs/applications/sources/github/app#show-deployments-on-github).

The mandatory permissions grant read access to repository contents, metadata, and email addresses.

Select **Register with GitHub**.

### 3. Register the app on GitHub

![GitHub manifest page for naming and creating the GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/5.webp)

1. Enter a unique GitHub App name.
2. Select **Create GitHub App**.

GitHub returns you to Coolify after creating the app. Coolify stores the generated App ID, client credentials, webhook secret, and private key.

GitHub registers the app on the account that its form shows. When you entered an **Organization** but your GitHub user cannot manage GitHub Apps of that organization, GitHub registers the app on your personal account. Coolify then shows an error that names the account. Make sure that your GitHub user is an owner or a GitHub App manager of the organization, then delete the GitHub App on GitHub and in Coolify, and create it again.

### 4. Install repository access

![Install Repositories on GitHub action in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/6.webp)

Select **Install repositories** in the repository-access prompt shown after registration.

![GitHub App repository-access selection](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/7.webp)

Choose **All repositories** or **Only select repositories**, then select **Install**.

Use selected repositories when the app does not need account-wide access.

![Completed GitHub App source in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/8.webp)

After GitHub returns to Coolify, confirm that the source shows an installation and repository-management actions.

### 5. Create an application

![Coolify project page with the New button](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/9.webp)

1. Open the required project and environment.
2. Select **+ New**.

![Private Repository with GitHub App resource type](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/10.webp)

3. Select &#x2A;*Private Repository (with GitHub App)**.

### 6. Choose the deployment server

> **Info: Self-hosted Coolify includes localhost**
>
> A self-hosted installation starts with a **localhost** server. Coolify selects it automatically when no other deployment server is available.

![Server selection for a new GitHub application](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/11.webp)

Choose the server where the application should run.

### 7. Choose the GitHub App

![GitHub App source selection for a new application](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/12.webp)

Select the GitHub App source you created.

### 8. Configure and deploy the application

![Repository selection for a GitHub App application](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/13.webp)

Choose a repository and select **Load Repository**.

![Branch and build configuration for a GitHub App application](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/14.webp)

Choose the branch, **Build pack**, base directory, internal port, and any required build settings. Read [Build applications](https://coolify.io/docs/applications/builds/overview) when you need help choosing a build method.

Select **Continue**, configure the application domain and variables, then deploy it.

Open **Deployment Logs** and confirm that Coolify clones the selected repository and commit.

**Manual installation**

Use manual installation for self-hosted GitHub Enterprise or when you must control the GitHub App configuration yourself.

You will transfer these values to Coolify:

* App ID
* Installation ID
* Client ID
* Client Secret
* Webhook Secret
* GitHub App private key

### 1. Create the source in Coolify

![Sources page in Coolify with the Add button](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/15.webp)

Open **Sources** and select **New source > GitHub App**.

![New GitHub App source name and organization fields](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/16.webp)

Enter the source name and optional organization, then select **Continue**.

The same **System wide** and self-hosted GitHub settings described in the automated path apply.

![Manual Installation choice for a GitHub App source](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/17.webp)

In **Manual installation**, select **Continue manually**. Coolify opens the source fields where you will later enter the GitHub App credentials.

### 2. Open GitHub App settings

GitHub places app creation under different account settings.

**Personal account**

![Developer settings in a personal GitHub account](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/19.webp)

1. Open your GitHub account settings.
2. Select **Developer settings**.

![New GitHub App button in personal account settings](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/20.webp)

3. Select **GitHub Apps**.
4. Select **New GitHub App**.

**Organization**

![GitHub Apps settings for an organization](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/21.webp)

1. Open the GitHub organization settings.
2. Select **Developer settings**.
3. Select **GitHub Apps**.
4. Select **New GitHub App**.

### 3. Configure the GitHub App

![GitHub App name and homepage URL fields](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/22.webp)

1. Enter a unique **GitHub App name**.
2. Enter the public Coolify URL as the **Homepage URL**.

Set the webhook URL to:

```txt
https://coolify.example.com/webhooks/source/github/events
```

Replace `https://coolify.example.com` with the public URL of your Coolify instance.

Generate a long random **Webhook secret**, save it in a password manager, and enable **SSL verification**.

![Repository permissions for a manually created GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/24.webp)

Under **Repository permissions**, grant:

| Permission      | Access                                                                                 |
| :-------------- | :------------------------------------------------------------------------------------- |
| Contents        | Read-only                                                                              |
| Metadata        | Read-only                                                                              |
| Email addresses | Read-only                                                                              |
| Pull requests   | Read and write only when preview deployments are required                              |
| Deployments     | Read and write only when GitHub should [show deployments](https://coolify.io/docs/applications/sources/github/app#show-deployments-on-github) |

![Webhook event subscriptions and installation scope for a GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/25.webp)

Under **Subscribe to events**:

1. Enable **Push**.
2. Enable **Pull request** when preview deployments are required.
3. Limit installation to the current account unless other accounts must install this app.
4. Select **Create GitHub App**.

### 4. Collect the app credentials

![App ID and Client ID on the GitHub App settings page](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/26.webp)

Copy the **App ID** and **Client ID**.

![Generate a new client secret action on GitHub](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/27.webp)

Select **Generate a new client secret**, then copy the generated **Client Secret**.

![Generate a private key action on GitHub](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/28.webp)

Under **Private keys**, select **Generate a private key**. GitHub downloads a `.pem` file.

Keep the Client Secret, Webhook Secret, and private key confidential.

### 5. Install the app and find the Installation ID

![Install App navigation item in GitHub App settings](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/29.webp)

Open **Install App**, then select **Install** for the required account or organization.

![Repository-access selection while installing a GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/30.webp)

Choose all repositories or selected repositories, then complete the installation.

![Settings action for an installed GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/31.webp)

Open the installation settings.

![GitHub App Installation ID in the browser URL](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/32.webp)

Copy the numeric Installation ID from the URL after `/installations/`.

### 6. Add the private key and credentials to Coolify

![Private Keys page under Keys and Tokens in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/33.webp)

1. Open **Keys & Tokens > Private Keys**.
2. Select **New private key > Add manually**.

![New private key form in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/34.webp)

3. Give the key a descriptive name.
4. Paste the complete contents of the `.pem` file.
5. Select **Continue** to save the private key.

![GitHub App credential fields in Coolify](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/35.webp)

6. Return to **Sources**, open the GitHub App, and select **General**.
7. Enter the App ID, Installation ID, Client ID, Client Secret, and the same Webhook Secret configured on GitHub.
8. Select the private key you added.
9. Select **Save changes**.
10. Select **Sync name**. A successful sync confirms that Coolify can authenticate as the GitHub App.

### 7. Create and deploy an application

![Coolify project page with the New button](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/36.webp)

Open a project and environment, then select **+ New**.

![Private Repository with GitHub App resource type](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/37.webp)

Select &#x2A;*Private Repository (with GitHub App)**.

![Deployment server selection for a GitHub application](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/38.webp)

Choose the deployment server.

![GitHub App source selection](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/39.webp)

Select the manually created GitHub App.

![Repository selection for the GitHub App](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/40.webp)

Choose the repository and select **Load Repository**.

![Application branch and build settings](https://coolify.io/docs/images/applications/ci-cd/github/setup-app/41.webp)

Choose the branch and build settings, then continue to the application configuration and deploy it.

Confirm the repository clone and selected commit in **Deployment Logs**.

***

## Change repository access

Open **Sources**, select the GitHub App, open **General**, then select **Repositories**. Change the installation's repository access on GitHub and return to Coolify.

Refresh the repository list before creating another application. Removing repository access prevents new clones and webhook deployments for applications that use that repository.

## Install the app on another account

One GitHub App can be installed on more than one account or organization. Select **Repositories** and install the app on the other account. Coolify adds a new source for each account that installs the app, and the source lists show the account of each installation. The applications of the first account keep their source and repository access.

## Show deployments on GitHub

> **Info: GitHub deployments require Coolify v4.7.0**
>
> GitHub deployments are available in Coolify v4.7.0 or above.

When the GitHub App has the `Deployments: write` repository permission, Coolify reports each deployment and preview deployment to GitHub Deployments. GitHub then shows what is deployed on the branch and the pull request.

* The production environment has the name of the application. A preview uses the name of the application with `(preview)`.
* Each status links to the deployment log in Coolify. After a successful deployment, the status also links to the first domain of the application or the preview.
* When a pull request closes, Coolify marks its preview deployments as inactive.

This needs a private GitHub App. The public GitHub source of public repositories cannot report deployments.

To add the permission to an existing GitHub App:

1. Open **Sources**, select the GitHub App, then open **Permissions**.
2. Select **Update on GitHub**, set **Deployments** to **Read and write**, and accept the permission update on GitHub.
3. Return to Coolify and select **Refetch**. The **GitHub deployments** section shows `write` for **Deployments**.

## Team access

A member who has access only to some projects, environments, or resources cannot select a team GitHub App for a new application or as the new source of an application. This needs write access on the whole team, in the UI and through the API. An application keeps the source that it already uses.

## Detect build files

Use [Smart Scan](https://coolify.io/docs/applications/builds/smart-scan) in the creation form to detect Dockerfiles or Compose files and review optional environment-template imports. Set the correct **Base directory** before scanning a monorepo.
