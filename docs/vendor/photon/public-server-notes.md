<!-- Written 2026-12-15 from requests to https://photon.komoot.io and its home page (https://photon.komoot.io/). -->

# Photon public server: observed behaviour

- Terms (home page): "You can use the API for your project, but please be fair - extensive usage will be throttled. We do not guarantee for the availability and usage might be subject of change in the future." No key, no signup.
- CORS: sends `Access-Control-Allow-Origin: *`, so a browser can call it directly.
- `lang` on the public server accepts only `default`, `de`, `en`, `fr`. `lang=el` answers HTTP 400 with
  `{"lang":[{"message":"Language is not supported. Supported are: default, de, en, fr","value":"el"}]}`.
  `default` (or no `lang` and no `Accept-Language` match) returns the local `name` tag, i.e. Greek in Attica.
- Example that works for Athens: `/api/?q=Ερμού&limit=3&lat=37.9755&lon=23.7348&bbox=23.3,37.6,24.2,38.4`
  returns GeoJSON Features with `properties.name`, `street`, `housenumber`, `locality`, `district`, `city`,
  `type` (`house`, `street`, `locality`, `district`, `city`, ...), `extent`, and `geometry.coordinates` `[lon, lat]`.
- Data is OpenStreetMap (ODbL): credit "© OpenStreetMap contributors".
