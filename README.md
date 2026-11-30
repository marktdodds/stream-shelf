# Stream Shelf

Stream Shelf is a static, browser-based prototype for searching movies and TV series and opening third-party embedded players. It has no application server or build step.

## Run locally

From the project directory, run:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also serve the files with another static web server.

## Search and playback

1. To enable search, obtain your own TMDB API v3 key or API Read Access Token from your [TMDB account settings](https://www.themoviedb.org/settings/api).
2. Open **TMDB search settings**, enter the credential, and select **Save**.
3. Search for a title, select it, choose a provider, and press **Play**.
4. Use the season and episode list or the previous and next buttons to navigate a series.

The Home and My List views show recently opened titles. Watch history is stored in this browser and remembers the last episode opened, not the playback position. Remove a title from its detail view.

You can also enter a TMDB ID directly. For a TV series, enter the season and episode. The Blue Lock example works without a TMDB credential.

The browser stores the credential in local storage for this origin. Select **Clear** in the settings to remove it. Anyone with access to the browser profile, or scripts running on the same origin, can access it.

The selected provider supplies the embedded player. Provider availability, advertisements, verification, and device compatibility can vary. Stream Shelf does not remove ads within embedded players or host video. Use content and services you are authorized to access.

## Development

The app is in `index.html`, `style.css`, and `app.js`. The page uses a Content Security Policy that allows scripts and styles from the same origin. TMDB search and embedded playback require an internet connection.

## License

Stream Shelf is available under the [MIT License](LICENSE). Third-party services and content have their own terms and rights.
