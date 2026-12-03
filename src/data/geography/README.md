# Geographic boundaries

The bundled world-country geometry is Natural Earth Admin 0 Countries at 1:110m, version 5.1.1, plus Natural Earth's 1:110m Tiny Countries layer for small states omitted from the main polygons. The project keeps only ISO3-like identifiers, English country names, and geometry. The geometry is matched against the canonical `MEMBER_STATES` records in `src/data/resilience.ts`; the map does not define membership.

Source: https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/ and the v5.1.1 GeoJSON files in https://github.com/nvkelso/natural-earth-vector/tree/v5.1.1/geojson

License: Natural Earth data is public domain; attribution is optional. This implementation records the source for provenance.

Natural Earth depicts de facto boundaries by default. The graphic is a general geographic reference, not an ICESCO institutional statement about sovereignty or disputed borders. 1:110m geometry is generalized; small-country targets are supplemented with accessible markers and the complete directory remains available as an alternative.
