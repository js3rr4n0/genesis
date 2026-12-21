**English** · [Español](README.es.md)

# Génesis

A god simulator that runs entirely on your phone. Civilizations start with nothing and work their way, one discovery at a time, from the first fire to the stars. You watch, help, talk to them, or make their lives harder.

<p>
  <img src="docs/mundo.jpg" width="24%" alt="Planet view with the title screen">
  <img src="docs/aldea.jpg" width="24%" alt="Stone age village around a fire at night">
  <img src="docs/medieval.jpg" width="24%" alt="Medieval town square">
  <img src="docs/persona.jpg" width="24%" alt="A selected villager and her card">
</p>

## What it does

- **A whole 3D planet** with continents, climates, borders and city lights. Tap a territory and go down to its towns.
- **People with lives.** Each villager has a personality, needs, a trade, friends, enemies, secrets and a biography. They fall in love, fight, invent, rebel and grow old.
- **38 discoveries in 10 eras**, each one researched in steps by an inventor you can watch at work.
- **A living environment.** Fire spreads, lakes freeze, seasons change, animals hunt and are hunted. Food, water, wood and warmth matter.
- **25 powers**, from rain and blessings to meteors and terrain sculpting. You can also pick people up with your finger.
- **Plain-language commands** in Spanish: "¿quién gobierna?", "investiguen la rueda", "Kalu, andá a pescar". They are parsed locally, with no server or AI service.
- **Offline and private.** No account, no network, no ads. The game saves on the device and can export its save file.

The game's interface is in Spanish.

## Run it

```sh
npm install
npm run build   # writes dist/index.html, a single self-contained file
npm test        # simulates several towns without graphics
```

Open `dist/index.html` in any browser with WebGL 2.

## Android app

`npm run apk` builds and signs `dist/Genesis.apk` without Gradle. It needs a JDK and the Android command-line packages listed in [`android/build.sh`](android/build.sh). The app is a small full-screen WebView around the same file and asks only for the vibration permission.

A signing key is created on the first build and is ignored by git. Keep it: Android only installs updates signed with the same key.

## How it is organized

| Folder | Contents |
| --- | --- |
| `src/sim` | Civilizations, towns, people, animals, weather, fire, powers and the command parser |
| `src/render` | Three.js renderer: terrain, water, buildings, foliage, characters, effects, camera, planet |
| `src/ui` | Interface, icons and procedural audio |
| `android` | Android wrapper and build script |
| `test` | Headless simulation test |

All geometry, textures, sounds and music are generated in code; the only bundled assets are two fonts (Marcellus and Inter, both under the SIL Open Font License). Built with [three.js](https://threejs.org) and [esbuild](https://esbuild.github.io).
