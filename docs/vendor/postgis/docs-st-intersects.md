<!-- Source: https://postgis.net/docs/ST_Intersects.html -->
<!-- Fetched: 2026-12-01 -->

ST_Intersects  
---  
[Prev](ST_Equals.html) | 7.11.1. Topological Relationships |  [Next](ST_LineCrossingDirection.html)  
  
## Name

ST_Intersects — Tests if two geometries intersect (they have at least one point in common)

## Synopsis

`boolean **ST_Intersects**(` geometry geomA , geometry geomB `)`;

`boolean **ST_Intersects**(` geography geogA , geography geogB `)`;

## Description

Returns `true` if two geometries intersect. Geometries intersect if they have any point in common. 

For geography, a distance tolerance of 0.00001 meters is used (so points that are very close are considered to intersect).

In mathematical terms: _ST_Intersects(A, B) ⇔ A ⋂ B ≠ ∅_

Geometries intersect if their DE-9IM Intersection Matrix matches one of: 

  * `T********`

  * `*T*******`

  * `***T*****`

  * `****T****`




Spatial intersection is implied by all the other spatial relationship tests, except [ST_Disjoint](ST_Disjoint.html "ST_Disjoint"), which tests that geometries do NOT intersect.

|   
---|---  
This function automatically includes a bounding box comparison that makes use of any spatial indexes that are available on the geometries.   
  
Changed: 3.0.0 SFCGAL version removed and native support for 2D TINS added.

Enhanced: 2.5.0 Supports GEOMETRYCOLLECTION.

Enhanced: 2.3.0 Enhancement to PIP short-circuit extended to support MultiPoints with few points. Prior versions only supported point in polygon.

Performed by the GEOS module (for geometry), geography is native

Availability: 1.5 support for geography was introduced.

|   
---|---  
For geography, this function has a distance tolerance of about 0.00001 meters and uses the sphere rather than spheroid calculation.  
  
|   
---|---  
NOTE: this is the "allowable" version that returns a boolean, not an integer.  
  
This method implements the [OGC Simple Features Implementation Specification for SQL 1.1.](http://www.opengeospatial.org/standards/sfs) s2.1.1.2 //s2.1.13.3 \- ST_Intersects(g1, g2 ) --> Not (ST_Disjoint(g1, g2 )) 

This method implements the SQL/MM specification. SQL-MM 3: 5.1.27

This method supports Circular Strings and Curves. 

This function supports Triangles and Triangulated Irregular Network Surfaces (TIN). 

## Geometry Examples

Code

Copy
    
    
    SELECT ST_Intersects('POINT(0 0)'::geometry, 'LINESTRING ( 2 0,0 2 )'::geometry);

Output
    
    
    f

Figure

Code

Copy
    
    
    SELECT ST_Intersects('POINT(0 0)'::geometry, 'LINESTRING ( 0 0,0 2 )'::geometry);

Output
    
    
    t

Figure

This example looks up rows in a table; for faster lookup, the geometry column should have a GiST index.

Code

Copy
    
    
    SELECT id, name FROM cities WHERE ST_Intersects(geom, 'SRID=4326;POLYGON((28 53,27.707 52.293,27 52,26.293 52.293,26 53,26.293 53.707,27 54,27.707 53.707,28 53))');

Output
    
    
     id | name
    ----+-------
      2 | Minsk
    (1 row)

## Geography Examples

Code

Copy
    
    
    SELECT ST_Intersects('SRID=4326;LINESTRING(-43.23456 72.4567,-43.23456 72.4568)'::geography,
    'SRID=4326;POINT(-43.23456 72.4567772)'::geography
    );

Output
    
    
    t

## See Also

[&&](geometry_overlaps.html "&&"), [ST_3DIntersects](ST_3DIntersects.html "ST_3DIntersects"), [ST_Disjoint](ST_Disjoint.html "ST_Disjoint")

[Prev](ST_Equals.html) |  [Up](reference.html#id1353) |  [Next](ST_LineCrossingDirection.html)  
---|---|---  
ST_Equals  |  [Home](index.html) |  ST_LineCrossingDirection
