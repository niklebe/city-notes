<!-- Source: https://postgis.net/docs/ST_MakeEnvelope.html -->
<!-- Fetched: 2026-12-01 -->

ST_MakeEnvelope  
---  
[Prev](ST_LineFromMultiPoint.html) | 7.3. Geometry Constructors |  [Next](ST_MakeLine.html)  
  
## Name

ST_MakeEnvelope — Creates a rectangular Polygon from minimum and maximum coordinates.

## Synopsis

`geometry **ST_MakeEnvelope**(`float xmin, float ymin, float xmax, float ymax, integer srid=unknown`)`;

## Description

Creates a rectangular Polygon from the minimum and maximum values for X and Y. Input values must be in the spatial reference system specified by the SRID. If no SRID is specified the unknown spatial reference system (SRID 0) is used.

Availability: 1.5

Enhanced: 2.0: Ability to specify an envelope without specifying an SRID was introduced.

## Examples

Building a bounding box polygon.

Code

Copy
    
    
    SELECT ST_MakeEnvelope(10, 10, 11, 11, 4326);

Output

Show HEXEWKB
    
    
    POLYGON((10 10, 10 11, 11 11, 11 10, 10 10))
    
    
    0103000020E610000001000000050000000000000000002440000000000000244000000000000024400000000000002640000000000000264000000000000026400000000000002640000000000000244000000000000024400000000000002440

Figure

## See Also

[ST_MakePoint](ST_MakePoint.html "ST_MakePoint"), [ST_MakeLine](ST_MakeLine.html "ST_MakeLine"), [ST_MakePolygon](ST_MakePolygon.html "ST_MakePolygon"), [ST_TileEnvelope](ST_TileEnvelope.html "ST_TileEnvelope")

[Prev](ST_LineFromMultiPoint.html) |  [Up](reference.html#Geometry_Constructors) |  [Next](ST_MakeLine.html)  
---|---|---  
ST_LineFromMultiPoint  |  [Home](index.html) |  ST_MakeLine
