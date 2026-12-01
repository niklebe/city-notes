<!-- Source: https://postgis.net/docs/ST_SetSRID.html -->
<!-- Fetched: 2026-12-01 -->

ST_SetSRID  
---  
[Prev](ST_InverseTransformPipeline.html) | 7.7. Spatial Reference System Functions |  [Next](ST_SRID.html)  
  
## Name

ST_SetSRID — Set the SRID on a geometry.

## Synopsis

`geometry **ST_SetSRID**(`geometry geom, integer srid`)`;

## Description

Sets the SRID on a geometry to a particular integer value. Useful in constructing bounding boxes for queries.

|   
---|---  
This function does not transform the geometry coordinates in any way - it simply sets the meta data defining the spatial reference system the geometry is assumed to be in. Use [ST_Transform](ST_Transform.html "ST_Transform") if you want to transform the geometry into a new projection.  
  
This method implements the [OGC Simple Features Implementation Specification for SQL 1.1.](http://www.opengeospatial.org/standards/sfs)

This method supports Circular Strings and Curves. 

## Examples

Mark a point as WGS 84 longitude/latitude.

Code

Copy
    
    
    SELECT ST_SetSRID(ST_Point(-123.365556, 48.428611), 4326) AS wgs84long_lat;

Output

Show HEXEWKB
    
    
    SRID=4326;POINT(-123.365556 48.428611)
    
    
    0101000020E6100000D236FE4465D75EC059DAA9B9DC364840

Figure

Mark a point as WGS 84 longitude/latitude and then transform it to Web Mercator.

Code

Copy
    
    
    SELECT ST_Transform(ST_SetSRID(ST_Point(-123.365556, 48.428611), 4326), 3785) AS sphere_merc;

Output

Show HEXEWKB
    
    
    SRID=3785;POINT(-13732990.8753491 6178458.96425423)
    
    
    0101000020C90E000010DC02DC8F316AC16657B6BDA6915741

Figure

## See Also

[Section 4.5, “Spatial Reference Systems”](using_postgis_dbmanagement.html#spatial_ref_sys "4.5. Spatial Reference Systems"), [ST_SRID](ST_SRID.html "ST_SRID"), [ST_Transform](ST_Transform.html "ST_Transform"), [UpdateGeometrySRID](UpdateGeometrySRID.html "UpdateGeometrySRID")

[Prev](ST_InverseTransformPipeline.html) |  [Up](reference.html#SRS_Functions) |  [Next](ST_SRID.html)  
---|---|---  
ST_InverseTransformPipeline  |  [Home](index.html) |  ST_SRID
