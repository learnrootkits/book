<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.png">
    <img alt="The Rootkit Book: build a Linux kernel rootkit, then learn to catch it." src="assets/banner-light.png">
  </picture>
</h1>

<p>
  <a href="https://learnrootkits.com"><b>Home</b></a>
  &nbsp;·&nbsp;
  <a href="https://book.learnrootkits.com"><b>Read the book</b></a>
  &nbsp;·&nbsp;
  <a href="https://rootkitlings.com"><b>Exercises</b></a>
</p>

Build a Linux kernel rootkit, then learn to catch it.
This repository is the book, a step by step guide you read at
[book.learnrootkits.com](https://book.learnrootkits.com).

It is one of three parts of [learnrootkits.com](https://learnrootkits.com):

- The Rootkit Book, this repository, explains how each mechanism works.
- [Rootkitlings](https://rootkitlings.com) is the matching set of exercises, in the style of rustlings.
- The home page at [learnrootkits.com](https://learnrootkits.com) links the two together.

It is built with Astro and Starlight: light and dark themes, built-in search, and
small interactive widgets in the prose.

For education and authorized security testing only.

## Run it locally

```console
$ pnpm install
$ pnpm dev
```

The site is then at `http://localhost:4321`.

## Layout

- `src/content/docs` holds the chapters, one folder per part.
- `src/components` holds the widgets and diagrams.
- `src/code` holds the module's source at each step.

## Status

Part I, Foundations, is written and published. The later parts are in progress.

## License

The text and drawings are under [CC BY-SA 4.0](LICENSE).
The code, including the examples in the text, is under the [GPL, version 2 or later](LICENSE-CODE).
The files in `src/kernel/` come from the Linux kernel, under the GPL, version 2 only.
The fonts, Figtree and Source Code Pro, are under the [SIL Open Font License](public/fonts/OFL.txt).
