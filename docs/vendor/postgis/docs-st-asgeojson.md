<!-- Source: https://postgis.net/docs/ST_AsGeoJSON.html -->
<!-- Fetched: 2026-12-01 -->

ST_AsGeoJSON  
---  
[Prev](ST_AsGeobuf.html) | 7.9.3. Other Formats |  [Next](ST_AsGML.html)  
  
## Name

ST_AsGeoJSON — Return a geometry or feature in GeoJSON format.

## Synopsis

`text **ST_AsGeoJSON**(`record feature, text geom_column="", integer maxdecimaldigits=9, boolean pretty_bool=false, text id_column=''`)`;

`text **ST_AsGeoJSON**(`geometry geom, integer maxdecimaldigits=9, integer options=8`)`;

`text **ST_AsGeoJSON**(`geography geog, integer maxdecimaldigits=9, integer options=0`)`;

## Description

Returns a geometry as a GeoJSON "geometry" object, or a row as a GeoJSON "feature" object. 

The resulting GeoJSON geometry and feature representations conform with the [GeoJSON specifications RFC 7946](https://tools.ietf.org/html/rfc7946), except when the parsed geometries are referenced with a CRS other than WGS84 longitude and latitude ([EPSG:4326](https://epsg.io/4326), [urn:ogc:def:crs:OGC::CRS84](http://epsg.io/4326.gml)); the GeoJSON geometry object will then have a short CRS SRID identifier attached by default. 2D and 3D Geometries are both supported. GeoJSON only supports SFS 1.1 geometry types (no curve support for example). 

The `geom_column` parameter is used to distinguish between multiple geometry columns. If omitted, the first geometry column in the record will be determined. Conversely, passing the parameter will save column type lookups. 

The `maxdecimaldigits` argument may be used to reduce the maximum number of decimal places used in output (defaults to 9). If you are using EPSG:4326 and are outputting the geometry only for display, `maxdecimaldigits`=6 can be a good choice for many maps.

|   
---|---  
Using the _`maxdecimaldigits`_ parameter can cause output geometry to become invalid. To avoid this use [ST_ReducePrecision](ST_ReducePrecision.html "ST_ReducePrecision") with a suitable gridsize first.   
  
The `options` argument can be used to add BBOX or CRS in GeoJSON output: 

  * 0: means no option

  * 1: GeoJSON BBOX

  * 2: GeoJSON Short CRS (e.g EPSG:4326)

  * 4: GeoJSON Long CRS (e.g urn:ogc:def:crs:EPSG::4326)

  * 8: GeoJSON Short CRS if not EPSG:4326 (default)




The `id_column` parameter is used to set the "id" member of the returned GeoJSON features. As per GeoJSON RFC, this SHOULD be used whenever a feature has a commonly used identifier, such as a primary key. When not specified, the produced features will not get an "id" member and any columns other than the geometry, including any potential keys, will just end up inside the feature’s "properties" member.

When the input record includes duplicate column names, the resulting "properties" object will contain repeated keys. `ST_AsGeoJSON` raises a warning in that case because PostgreSQL jsonb keeps only the last value for duplicate keys.

The GeoJSON specification states that polygons are oriented using the Right-Hand Rule, and some clients require this orientation. This can be ensured by using [ST_ForcePolygonCCW](ST_ForcePolygonCCW.html "ST_ForcePolygonCCW"). The specification also requires that geometry be in the WGS84 coordinate system (SRID = 4326). If necessary geometry can be projected into WGS84 using [ST_Transform](ST_Transform.html "ST_Transform"): `ST_Transform(geom, 4326 )`. 

GeoJSON can be tested and viewed online at [geojson.io](http://geojson.io/) and [geojsonlint.com](http://geojson.io/). It is widely supported by web mapping frameworks: 

  * [OpenLayers GeoJSON Example](https://openlayers.org/en/latest/examples/geojson.html)

  * [Leaflet GeoJSON Example](https://leafletjs.com/examples/geojson/)

  * [Mapbox GL GeoJSON Example](https://www.mapbox.com/mapbox-gl-js/example/multiple-geometries/)




Availability: 1.3.4

Availability: 1.5.0 geography support was introduced.

Changed: 2.0.0 support default args and named args.

Changed: 3.0.0 support records as input

Changed: 3.0.0 output SRID if not EPSG:4326.

Changed: 3.5.0 allow specifying the column containing the feature id

Changed: 3.7.0 added warning about duplicate keys

This function supports 3d and will not drop the z-index. 

## Examples

Generate a FeatureCollection:

Code

Copy
    
    
    SELECT json_build_object(
        'type', 'FeatureCollection',
        'features', json_agg(ST_AsGeoJSON(t.*, id_column => 'id')::json)
        )
    FROM ( VALUES (1, 'one', 'POINT(1 1)'::geometry),
                  (2, 'two', 'POINT(2 2)'),
                  (3, 'three', 'POINT(3 3)')
         ) as t(id, name, geom);

Output
    
    
    {"type" : "FeatureCollection", "features" : [{"type": "Feature", "geometry": {"type":"Point","coordinates":[1,1]}, "id": 1, "properties": {"name": "one"}}, {"type": "Feature", "geometry": {"type":"Point","coordinates":[2,2]}, "id": 2, "properties": {"name": "two"}}, {"type": "Feature", "geometry": {"type":"Point","coordinates":[3,3]}, "id": 3, "properties": {"name": "three"}}]}

Generate a Feature:

Code

Copy
    
    
    SELECT ST_AsGeoJSON(t.*, id_column => 'id')
    FROM (VALUES (1, 'one', 'POINT(1 1)'::geometry)) AS t(id, name, geom);

Output
    
    
    {"type": "Feature", "geometry": {"type":"Point","coordinates":[1,1]}, "id": 1, "properties": {"name": "one"}}

Don't forget to transform your data to WGS84 longitude, latitude to conform with the GeoJSON specification:

Code

Copy
    
    
    SELECT ST_AsGeoJSON(ST_Transform(geom, 4326)) FROM fe_edges LIMIT 1;

Output
    
    
    {"type":"MultiLineString","coordinates":[[[-89.734634999999997,31.492072000000000],
    [-89.734955999999997,31.492237999999997]]]}
    

3D geometries are supported:

Code

Copy
    
    
    SELECT ST_AsGeoJSON('LINESTRING(1 2 3,4 5 6)');

Output
    
    
    {"type":"LineString","coordinates":[[1,2,3],[4,5,6]]}

Options argument can be used to add BBOX and CRS in GeoJSON output:

Code

Copy
    
    
    SELECT ST_AsGeoJSON(ST_SetSRID('POINT(1 1)'::geometry, 4326), 9, 4|1);

Output
    
    
    {"type":"Point","crs":{"type":"name","properties":{"name":"urn:ogc:def:crs:EPSG::4326"}},"bbox":[1.000000000,1.000000000,1.000000000,1.000000000],"coordinates":[1,1]}
    

## See Also

[ST_GeomFromGeoJSON](ST_GeomFromGeoJSON.html "ST_GeomFromGeoJSON"), [ST_ForcePolygonCCW](ST_ForcePolygonCCW.html "ST_ForcePolygonCCW"), [ST_Transform](ST_Transform.html "ST_Transform")

[Prev](ST_AsGeobuf.html) |  [Up](reference.html#id1352) |  [Next](ST_AsGML.html)  
---|---|---  
ST_AsGeobuf  |  [Home](index.html) |  ST_AsGML
