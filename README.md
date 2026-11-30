# Stream Shelf

Stream Shelf is a static, browser-based prototype for searching movies and TV series and opening third-party embedded players. It uses Firebase for optional personal sync and has no application server or build step.

## Run locally

From the project directory, run:

```sh
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also serve the files with another static web server.

## Search and playback

1. Sign in with the configured Google account. New account registration is disabled.
2. To enable search, obtain your own TMDB API v3 key or API Read Access Token from your [TMDB account settings](https://www.themoviedb.org/settings/api).
3. Open **Settings**, enter the credential, and select **Save key**.
4. Search for a title, select it, choose a provider, and press **Play**.
5. Use the season and episode list or the previous and next buttons to navigate a series.

The Home and My List views show recently opened titles. Watch history remembers the last episode opened, not the playback position. Remove a title from its detail view.

You can also enter a TMDB ID directly. For a TV series, enter the season and episode. The Blue Lock example works without a TMDB credential.

## Cloud sync

Sign in with the configured Google account to access the app and sync watch history and the TMDB key across devices. Existing local data is merged the first time you sign in on each browser. Firestore rules restrict database access to the configured account.

The TMDB key is stored unencrypted in Firestore and cached in browser local storage. Anyone with access to the browser profile or scripts running on the same origin can access it. Signing out leaves the local cache on the device. Remove the key in Settings to remove it from the cloud when signed in. Changes made while signed in are queued locally and retried when the connection returns.

The selected provider supplies the embedded player. Provider availability, advertisements, verification, and device compatibility can vary. Stream Shelf does not remove ads within embedded players or host video. Use content and services you are authorized to access.

## Development

The app is in `index.html`, `style.css`, `app.js`, and `cloud.js`. Firebase project and account-specific access rules are in `firebase.json`, `.firebaserc`, and `firestore.rules`. The Content Security Policy allows Firebase SDK scripts from Google’s CDN. TMDB search and embedded playback require an internet connection.

## License

Stream Shelf is available under the [MIT License](LICENSE). Third-party services and content have their own terms and rights.
