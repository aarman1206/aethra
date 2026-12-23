# Contributing to Aethra

Thank you for helping improve Aethra. Reports from users, documentation changes, and code contributions are welcome.

## Getting started

1. Fork the repository and clone your fork.
2. Use Node.js 26, matching the existing deployment workflow (with nvm: `nvm install && nvm use`).
3. Run `npm ci` to install the locked dependencies.
4. Run `npm run dev` and open the URL printed by Vite.
5. Create a feature branch from `main`.

## Reporting bugs or suggesting features

Search the [existing issues](https://github.com/aarman1206/aethra/issues) first. For bugs, include the browser, OS, selected city or coordinates when relevant, expected behavior, actual behavior, and reproduction steps. Avoid including precise personal locations, credentials, or other sensitive information in public reports. For a feature, describe the use case and the expected benefit.

## Before submitting a pull request

- Keep your changes focused and explain their motivation.
- Run `npm run lint` and `npm run build`, and report the actual results.
- Manually test the affected weather scene or interface. Include screenshots for visual changes when useful.
- For changes to meteorological data, link the source documentation, note units and time zones, and explain simulation assumptions.
- Preserve attribution and licensing for third-party code, textures, imagery, and datasets.
- Avoid committing generated build output, local backup files, or credentials.

Open a pull request against `main` and link any related issue. Explain what was changed, how it was verified, and known limitations. Significant architecture or API changes are best discussed in an issue first.

## License

By submitting contributions, you agree that your original contributions to the project are provided under its [MIT License](LICENSE). Only submit material you have permission to contribute.

Please keep feedback respectful, constructive, and relevant to the project.
