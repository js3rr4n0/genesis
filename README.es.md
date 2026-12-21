[English](README.md) · **Español**

# Génesis

Un simulador de Dios que corre entero en tu teléfono. Los pueblos empiezan sin nada y avanzan, un descubrimiento a la vez, desde el primer fuego hasta las estrellas. Vos mirás, ayudás, les hablás o les complicás la vida.

**[Jugalo en el navegador](https://js3rr4n0.github.io/genesis/)**, en el celular o en la computadora.

<p>
  <img src="docs/mundo.jpg" width="24%" alt="El planeta con la portada del juego">
  <img src="docs/mapa.jpg" width="24%" alt="Ciudades y fronteras vistas desde lejos en el mapa abierto">
  <img src="docs/batalla.jpg" width="24%" alt="Un ejército asalta una ciudad por la calle principal">
  <img src="docs/noticiero.jpg" width="24%" alt="Un noticiero anuncia el resultado de una elección">
</p>
<p>
  <img src="docs/aldea.jpg" width="24%" alt="Aldea prehistórica alrededor del fuego, de noche">
  <img src="docs/medieval.jpg" width="24%" alt="Plaza de un pueblo medieval">
  <img src="docs/protesta.jpg" width="24%" alt="Vecinos con carteles protestan en la plaza">
  <img src="docs/persona.jpg" width="24%" alt="Una persona elegida y su ficha">
</p>
<p>
  <img src="docs/campo.jpg" width="24%" alt="Un ganadero cuida sus animales junto al cultivo">
  <img src="docs/pesca.jpg" width="24%" alt="Dos personas pescan desde sus botes">
  <img src="docs/ofrendas.jpg" width="24%" alt="Ofrendas en el altar y una vecina que llama al jugador">
  <img src="docs/tractor.jpg" width="24%" alt="Un tractor siembra frente a los puestos del mercado">
</p>

## Qué tiene

- **Un planeta entero en 3D y un solo mapa abierto.** Bajás donde quieras y vas de una ciudad a otra sin cortes, sobre un terreno continuo con costas, bosques, montañas y caminos.
- **Territorios que se pelean.** Los pueblos crecen, mandan colonos a fundar ciudades, comercian con caravanas y se declaran guerras. Los ejércitos marchan de verdad por el mapa y las fronteras cambian; si un pueblo desaparece, quedan sus ruinas.
- **Gobiernos que evolucionan**: del jefe de aldea a caciques, reyes, emperadores, cónsules, presidentes y dictadores, con un alcalde por ciudad. Hay herencias, elecciones con campaña y conteo de votos, protestas, disturbios y golpes de Estado.
- **Noticias filmadas** cuando pasa algo grande, con el estilo de cada época: pregonero, gaceta, noticiero en blanco y negro o televisión en vivo.
- **Gente con vida propia.** Cada persona tiene carácter, necesidades, oficio, amigos, enemigos, secretos y biografía. Se enamoran, pelean, inventan, se rebelan y envejecen.
- **Campo, ganado y pesca según la región.** Cada clima tiene sus cultivos y sus animales: cacao y búfalos en la selva, dátiles y camellos en el desierto, papa y llamas en las colinas. Los rebaños se reproducen, hay muelles y botes, y con los siglos llegan el riego y el tractor.
- **Oficios que cambian con la época.** Carpinteros, médicos, maestros, vendedores, músicos y más, con sus talleres, escuelas y hospitales. Los guerreros se vuelven soldados, espadachines, guardias y, al final, policías.
- **Ricos, clase media y pobres.** Cada familia gana, gasta y hereda; se nota en su casa, en su ropa y en lo que te pide. Los pueblos firman tratados comerciales para conseguir lo que su tierra no da.
- **Tiempo libre de verdad.** Juegan a la pelota, pescan, pintan, bailan, leen, juegan al ajedrez o tocan en la plaza.
- **Una fe viva.** Saben que hay alguien arriba. Cada pueblo inventa su religión, levanta altares, templos y catedrales, te deja ofrendas y te llama cuando necesita algo. Lo que ofrendan sirve para hacer milagros.
- **38 descubrimientos en 10 eras**, cada uno investigado por pasos por un inventor al que podés ver trabajar.
- **Un entorno vivo.** El fuego se propaga, los lagos se congelan, cambian las estaciones y los animales cazan y son cazados. La comida, el agua, la madera y el calor importan.
- **Más de 30 poderes**, desde la lluvia y las bendiciones hasta los meteoritos y esculpir el terreno. También podés levantar gente con el dedo, darle ideas a alguien, asustarlo, cambiarle el corazón, darle el mando o quitarle la vida.
- **Órdenes en lenguaje natural**: «¿quién gobierna?», «investiguen la rueda», «Kalu, andá a pescar», «hagan elecciones», «siembren maíz», «firmen un tratado». Se interpretan en el teléfono, sin servidores ni servicios de IA.
- **Sin conexión y privado.** Sin cuenta, sin internet y sin anuncios. La partida se guarda en el dispositivo y se puede exportar.

## Cómo correrlo

```sh
npm install
npm run build   # genera dist/index.html, un solo archivo con todo adentro
npm test        # simula varios pueblos sin gráficos
```

Abrí `dist/index.html` en cualquier navegador con WebGL 2.

## Versión web

`npm run web` genera `dist/web`: el mismo juego con manifiesto y service worker, para instalarlo y jugar sin conexión. Esa carpeta es la que sirve la rama `gh-pages`. En la computadora se juega con el mouse y la rueda, o con W A S D, Q y E.

## App de Android

`npm run apk` compila y firma `dist/Genesis.apk` sin Gradle. Necesita un JDK y los paquetes de Android que se indican en [`android/build.sh`](android/build.sh). La app es un WebView a pantalla completa con ese mismo archivo y solo pide permiso para vibrar.

La primera vez se crea una clave de firma que git ignora. Guardala: Android solo instala actualizaciones firmadas con la misma clave.

## Cómo está organizado

| Carpeta | Contenido |
| --- | --- |
| `src/sim` | Civilizaciones, terreno, ciudades, personas, oficios, economía, campo, comercio, religión, política, guerras y columnas, animales, clima, fuego, poderes e intérprete de órdenes |
| `src/render` | Dibujo con Three.js: terreno por trozos, agua, edificios, follaje, personajes, efectos, cámara, planeta y mundo abierto |
| `src/ui` | Interfaz, noticias, íconos y audio generado |
| `web` | Manifiesto, íconos y service worker de la versión web |
| `android` | Envoltorio de Android y compilación |
| `test` | Prueba de la simulación sin gráficos |

Toda la geometría, las texturas, los sonidos y la música se generan por código; lo único incluido son dos tipografías (Marcellus e Inter, ambas con licencia SIL Open Font). Hecho con [three.js](https://threejs.org) y [esbuild](https://esbuild.github.io).
