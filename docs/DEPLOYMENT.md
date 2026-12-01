# Deployment

creact deploys to Netlify, following the [React Router guide](https://reactrouter.com/how-to/netlify). [`netlify.toml`](../netlify.toml) has the build settings.

Set the production environment variables in Netlify. [Configuration](./CONFIGURATION.md#environment-variables) lists them. The app won't start without the required ones.

To try a production build first, run `mise run preview`. It builds the app and serves it on your machine.
