mapboxgl.accessToken = mapToken;

const coordinates =
  listing.geometry &&
  listing.geometry.coordinates &&
  listing.geometry.coordinates.length
    ? listing.geometry.coordinates
    : [77.209, 28.6139];

const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/streets-v12",
  center: coordinates,
  zoom: 9,
});

const popup = new mapboxgl.Popup({ offset: 25 }).setText(
  `${listing.title} — Exact Location will be provided after booking`
);

const marker = new mapboxgl.Marker({ color: "red" })
  .setLngLat(coordinates)
  .setPopup(popup)
  .addTo(map);
