# Deployment

creact deploys to Netlify, following the [React Router guide](https://reactrouter.com/how-to/netlify). [`netlify.toml`](../netlify.toml) has the build settings.

Set the production environment variables in Netlify. [Configuration](./CONFIGURATION.md#environment-variables) lists them. The app won't start without the required ones.

To try a build on your machine first, run `mise run preview`. It runs with mise's `NODE_ENV=development`, so it won't catch a missing production variable.
