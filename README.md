# Study Stuff

Two independent study kits, each with its own source, build script and Vercel configuration.

| App | Directory | Live site |
| --- | --- | --- |
| Operating Systems (OS Atlas) | [os/](os/) | [OS Study Kit](https://os-study-kit-test.vercel.app/) |
| Computer Networks (CN) | [cn/](cn/) | [CN Study Kit](https://cn-study-kit-test.vercel.app/) |

## Build locally

Use Node.js. Each build verifies its original source parts and generates a standalone `public/index.html`.

```sh
(cd os && node build.mjs)
(cd cn && node build.mjs)
```

Each Vercel project uses its matching directory as its Root Directory (`os` or `cn`), runs `node build.mjs`, and serves `public`. Both deploy from the `main` branch.
