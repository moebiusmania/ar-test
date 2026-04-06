# Learning AR.js

My personal takes experimenti the AR.js library, just for personal use and fun.

## Local setup

Only requirement is Node.js installed, I'm using `v24.13` but lower versions should be fine.

1. Clone and cd into the repo

```bash
git clone
cd ar-test
```

2. Install the dependencies

```bash
npm ci
```

3. Run the dev server

```bash
npm run dev
```

4. the project will setup an `https` dev server on port 3000, so you will need to open this url in the browser

```
https://localhost:3000
```

if you want to test it on another device on your network, which is a bit more pratical for this kind of project, use this command that will also expose the local IP address:

```bash
npm run dev:host
```

the from your device open the the url with the IP address that will be shown.

## What about the assets

- the images have been generated with [Duck.ai]() image generator
- the 3D models are free downloads from [poly.pizza](https://poly.pizza)
  - [treasure chest](https://poly.pizza/m/O72u4Drp8k)

## License

Code is under the [MIT license](LICENSE).
