// Notre hymne : « Sarah ». Collez ici le lien Spotify du morceau
// (Partager > Copier le lien). Tant qu'il est vide, la section et son lien restent cachés.
export const HYMNE = "https://open.spotify.com/track/0b9GCb6balJXYXjvk6B7eM"; // « Sarah », Kedjevara

// open.spotify.com/(intl-fr/)track/ID?si=… → lecteur intégré Spotify (thème sombre)
export function lecteurSpotify(lien: string): string | null {
  const m = lien.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
  return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator&theme=0` : null;
}
