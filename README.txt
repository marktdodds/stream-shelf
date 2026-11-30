STREAM SHELF

Run locally: open a terminal in this folder and run:
  python3 -m http.server 8000
Then visit http://localhost:8000

Use the Blue Lock example without setup. For movie and TV search, add your own TMDB API v3 key or API Read Access Token in search settings; it is stored in the browser's local storage. You can also enter a TMDB movie or TV ID manually (plus season and episode for TV).

The player selector uses observed Vidcore, Vidrock and Vixsrc URL patterns: /movie/{tmdb-id} or /tv/{tmdb-id}/{season}/{episode}. The provider controls availability, ads, embedding, playback, and verification. An embed working on another site does not guarantee it will work on localhost or a TV. This prototype does not strip ads inside the embedded player.

To self-host, serve this folder from any static web server. TMDB data and the player require an internet connection. Protect your TMDB credential when using shared devices.
