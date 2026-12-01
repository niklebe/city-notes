<!-- Source: https://postgis.net/docs/ST_DWithin.html -->
<!-- Fetched: 2026-12-01 -->

ST_DWithin  
---  
[Prev](ST_DFullyWithin.html) | 7.11.2. Distance Relationships |  [Next](ST_PointInsideCircle.html)  
  
## Name

ST_DWithin — Tests if two geometries are within a given distance

## Synopsis

`boolean **ST_DWithin**(`geometry g1, geometry g2, double precision distance_of_srid`)`;

`boolean **ST_DWithin**(`geography gg1, geography gg2, double precision distance_meters, boolean use_spheroid = true`)`;

## Description

Returns true if the geometries are within a given distance

For geometry: The distance is specified in units defined by the spatial reference system of the geometries. For this function to make sense, the source geometries must be in the same coordinate system (have the same SRID).

For geography: units are in meters and distance measurement defaults to `use_spheroid = true`. For faster evaluation use `use_spheroid = false` to measure on the sphere. 

|   
---|---  
Use [ST_3DDWithin](ST_3DDWithin.html "ST_3DDWithin") for 3D geometries.  
  
|   
---|---  
This function call includes a bounding box comparison that makes use of any indexes that are available on the geometries.  
  
This method implements the [OGC Simple Features Implementation Specification for SQL 1.1.](http://www.opengeospatial.org/standards/sfs)

Availability: 1.5.0 support for geography was introduced

Enhanced: 2.1.0 improved speed for geography. See [Making Geography faster](https://web.archive.org/web/20160827203903/http://boundlessgeo.com/2012/07/making-geography-faster/) for details.

Enhanced: 2.1.0 support for curved geometries was introduced.

Prior to 1.3, [ST_Expand](ST_Expand.html "ST_Expand") was commonly used in conjunction with && and ST_Distance to test for distance, and in pre-1.3.4 this function used that logic. From 1.3.4, ST_DWithin uses a faster short-circuit distance function.

## Examples

This self-contained geometry example keeps the compared shapes visible while also returning the boolean results.

Code

Copy
    
    
    WITH sample AS (
      SELECT ST_Buffer('POINT(100 90)'::geometry, 50, 'quad_segs=2') AS coverage,
             ST_Point(120, 120) AS inside_pt,
             ST_Point(170, 90) AS outside_pt
    )
    SELECT ST_DWithin(coverage, inside_pt, 0) AS inside_now,
           ST_DWithin(coverage, outside_pt, 10) AS outside_within_10,
           coverage AS coverage_geom,
           inside_pt AS inside_geom,
           outside_pt AS outside_geom
    FROM sample;

Output

Show HEXEWKB
    
    
    -[ RECORD 1 ]-----
    inside_now        | t
    outside_within_10 | f
    coverage_geom     | POLYGON((150 90,135 55,100 40,65 55,50 90,65 125,100 140,135 125,150 90))
    inside_geom       | POINT(120 120)
    outside_geom      | POINT(170 90)
    
    
    t | f | 010300000001000000090000000000000000C062400000000000805640AED904F05EEB60404999EC3F84524B4000000000000059400000000000004440A44CF61F422950404899EC3F84524B4000000000000049400000000000805640A44CF61F422950405CB309E0BD565F4000000000000059400000000000806140AED904F05EEB60405CB309E0BD565F400000000000C062400000000000805640 | 01010000000000000000005E400000000000005E40 | 010100000000000000004065400000000000805640

Figure

Find the nearest hospital to each school. That is within 3000 units of the school. We do an ST_DWithin search to utilize indexes to limit our search list. That the non-indexable ST_Distance needs to process. If the units of the spatial reference is meters then units would be meters.

Code

Copy
    
    
    SELECT DISTINCT ON (s.gid) s.gid, s.school_name, s.geom, h.hospital_name
      FROM schools s
        LEFT JOIN hospitals h ON ST_DWithin(s.geom, h.geom, 3000)
      ORDER BY s.gid, ST_Distance(s.geom, h.geom);
    

The schools with no close hospitals. Find all schools with no hospital within 3000 units away from the school. Units are in units of spatial reference (for example meters, feet, or degrees).

Code

Copy
    
    
    SELECT s.gid, s.school_name
      FROM schools s
        LEFT JOIN hospitals h ON ST_DWithin(s.geom, h.geom, 3000)
      WHERE h.gid IS NULL;
    

Find locations more than 3000 units away from their nearest hospital. Use `NOT EXISTS` so that a location is returned only when no nearby hospital exists.

Code

Copy
    
    
    SELECT l.location_name
      FROM locations l
      WHERE NOT EXISTS (
        SELECT 1
        FROM hospitals h
        WHERE ST_DWithin(l.geom, h.geom, 3000)
      );
    

Find broadcasting towers that a receiver with limited range can receive. Data is geometry in Spherical Mercator (SRID=3857), ranges are approximate.

Code

Copy
    
    
    CREATE INDEX ON broadcasting_towers USING gist (geom);
    CREATE INDEX ON broadcasting_towers USING gist (ST_Expand(geom, sending_range));
    

Query towers that a 4-kilometer receiver in Minsk Hackerspace can get. Note: two conditions are required because the shorter `LEAST(b.sending_range, 4000)` will not use an index.

Code

Copy
    
    
    SELECT b.tower_id, b.geom
      FROM broadcasting_towers b
      WHERE ST_DWithin(b.geom, 'SRID=3857;POINT(3072163.4 7159374.1)', 4000)
        AND ST_DWithin(b.geom, 'SRID=3857;POINT(3072163.4 7159374.1)', b.sending_range);
    

## See Also

[ST_Distance](ST_Distance.html "ST_Distance"), [ST_3DDWithin](ST_3DDWithin.html "ST_3DDWithin")

[Prev](ST_DFullyWithin.html) |  [Up](reference.html#id1354) |  [Next](ST_PointInsideCircle.html)  
---|---|---  
ST_DFullyWithin  |  [Home](index.html) |  ST_PointInsideCircle
