# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Use Node.js 24 and npm. Install dependencies with `npm ci` and run `npm run dev`.
The Turkish site is at `/`, English at `/en` and the admin login at `/admin/login`.
Run `npm run build` and `npm start` for production. The PWA uses HTTPS or localhost.

## Server configuration

Set the variables listed in `.env.example` in Lovable Secrets or the server environment.
MongoDB stores projects, messages, social links, the administrator profile and sessions.
The initial administrator uses `ADMIN_EMAIL` and either `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH`. The hash takes precedence when both are configured. Once the administrator profile is saved, MongoDB supplies the login credentials. To use a hash, generate it locally with a private password supplied through the process environment.

```js
const {randomBytes, scryptSync} = require("node:crypto");
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(process.env.ADMIN_PASSWORD, salt, 64).toString("hex");
console.log(salt + ":" + hash);
```

Use a private R2 bucket and credentials with object read and write permissions. Images are converted to WebP and served through `/media/`. Each original file can be up to 5 MB.

Set the Telegram bot token and destination chat ID to receive contact requests. The bot must be allowed to post in that chat. The admin message detail shows delivery status and allows retrying failed notifications.
