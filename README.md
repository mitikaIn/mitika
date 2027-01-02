# Mitika

![Mitika logo, inspired by the Hindu goddess Saraswati](./public/icons/iconBackground512.png)

Mitika is a free and open-source audiobook player and ebook reader without any
ads or tracking. All your books are stored locally on your device, keeping your
data completely private.

Try it at [app.mitika.in](https://app.mitika.in). You can also try the preview
build at [dev.mitika.in](https://dev.mitika.in). Do note that the preview build
uses an in-memory database that is cleared whenever you close the app.

## Etymology

Mitika comes from a Hindi word meaning _a calm person_. The logo is inspired by
Saraswati, the Hindu goddess of knowledge, music, and learning.

## Getting started

Mitika uses [pnpm](https://pnpm.io/) as its package manager.

Clone the repository:

```sh
git clone https://github.com/mitikaIn/mitika.git
```

Install dependencies:

```sh
pnpm install
```

Start the development server:

```sh
pnpm run dev
```

Build for deployment. By default, the build targets `dev.mitika.in`. Set the
`DEPLOY=prod` environment variable to build for `app.mitika.in`:

```sh
pnpm run build
```

Mitika uses [Oxfmt](https://oxc.rs/docs/guide/usage/formatter) for formatting:

```sh
pnpm run checkFormat # Check for inconsistent formatting
pnpm run format      # Format all files
```

## Dependencies

Mitika relies on modern web platform features wherever possible to keep external
dependencies to a minimum.

For dependencies that are necessary, we enforce a security policy requiring any
new version to be [at least seven days old](./pnpm-workspace.yaml) before
upgrading.

## Acknowledgments

Mitika would not be possible without these open-source projects and platforms:

- [AutoAnimate](https://auto-animate.formkit.com/)
- [daisyUI](https://daisyui.com/)
- [MuPDF](https://mupdf.com/)
- [Nuxt](https://nuxt.com/)
- [Oxfmt](https://oxc.rs/docs/guide/usage/formatter)
- [Phosphor Icons](https://phosphoricons.com/)
- [SQLite](https://sqlite.org)
- [std-env](https://github.com/unjs/std-env)
- [Tailwind CSS](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vue.js](https://vuejs.org/)
- [Cloudflare](https://www.cloudflare.com/) – Production hosting for
  `app.mitika.in`
- [GitHub](https://github.com/) – Source repository and preview deployment for
  `dev.mitika.in`
- [pnpm](https://pnpm.io/)
- The open web community for its incredible documentation and tooling.

Special thanks to [Pishnipriya](https://www.instagram.com/pishnipriya_0822) for
the hand-drawn logo.

## License

Mitika is free software released under the [GNU Affero General Public License
v3.0 or later (AGPL-3.0-or-later)](./LICENSE).
