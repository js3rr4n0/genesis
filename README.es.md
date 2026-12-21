[English](README.md) · **Español**

# Génesis

Un simulador de Dios que corre entero en tu teléfono. Los pueblos empiezan sin nada y avanzan, un descubrimiento a la vez, desde el primer fuego hasta las estrellas. Vos mirás, ayudás, les hablás o les complicás la vida.

<p>
  <img src="docs/mundo.jpg" width="24%" alt="El planeta con la portada del juego">
  <img src="docs/aldea.jpg" width="24%" alt="Aldea prehistórica alrededor del fuego, de noche">
  <img src="docs/medieval.jpg" width="24%" alt="Plaza de un pueblo medieval">
  <img src="docs/persona.jpg" width="24%" alt="Una persona elegida y su ficha">
</p>

## Qué tiene

- **Un planeta entero en 3D**, con continentes, climas, fronteras y luces de ciudades. Tocás un territorio y bajás a sus pueblos.
- **Gente con vida propia.** Cada persona tiene carácter, necesidades, oficio, amigos, enemigos, secretos y biografía. Se enamoran, pelean, inventan, se rebelan y envejecen.
- **38 descubrimientos en 10 eras**, cada uno investigado por pasos por un inventor al que podés ver trabajar.
- **Un entorno vivo.** El fuego se propaga, los lagos se congelan, cambian las estaciones y los animales cazan y son cazados. La comida, el agua, la madera y el calor importan.
- **25 poderes**, desde la lluvia y las bendiciones hasta los meteoritos y esculpir el terreno. También podés levantar gente con el dedo.
- **Órdenes en lenguaje natural**: «¿quién gobierna?», «investiguen la rueda», «Kalu, andá a pescar». Se interpretan en el teléfono, sin servidores ni servicios de IA.
- **Sin conexión y privado.** Sin cuenta, sin internet y sin anuncios. La partida se guarda en el dispositivo y se puede exportar.

## Cómo correrlo

```sh
npm install
npm run build   # genera dist/index.html, un solo archivo con todo adentro
npm test        # simula varios pueblos sin gráficos
```

Abrí `dist/index.html` en cualquier navegador con WebGL 2.

## App de Android

`npm run apk` compila y firma `dist/Genesis.apk` sin Gradle. Necesita un JDK y los paquetes de Android que se indican en [`android/build.sh`](android/build.sh). La app es un WebView a pantalla completa con ese mismo archivo y solo pide permiso para vibrar.

La primera vez se crea una clave de firma que git ignora. Guardala: Android solo instala actualizaciones firmadas con la misma clave.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `src/sim` | Civilizaciones, pueblos, personas, animales, clima, fuego, poderes e intérprete de órdenes |
| `src/render` | Dibujo con Three.js: terreno, agua, edificios, follaje, personajes, efectos, cámara y planeta |
| `src/ui` | Interfaz, íconos y audio generado |
| `android` | Envoltorio de Android y compilación |
| `test` | Prueba de la simulación sin gráficos |

Toda la geometría, las texturas, los sonidos y la música se generan por código; lo único incluido son dos tipografías (Marcellus e Inter, ambas con licencia SIL Open Font). Hecho con [three.js](https://threejs.org) y [esbuild](https://esbuild.github.io).
