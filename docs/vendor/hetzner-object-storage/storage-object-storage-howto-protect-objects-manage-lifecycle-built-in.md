<!-- Source: https://docs.hetzner.com/storage/object-storage/howto-protect-objects/manage-lifecycle-built-in/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)
  3. [Object Storage](/storage/object-storage/)



# Adding lifecycle policies via built-in MinIO commands

Last change on 2026-09-29 • Created on 2026-09-18 • ID: ST-07749

To automatically delete objects after a set time period, you can use lifecycle policies. For more information about lifecycle policies, see the FAQ entry "[What are lifecycle policies and how do I use them?](/storage/object-storage/faq/buckets-objects#what-are-lifecycle-policies-and-how-do-i-use-them)".

The MinIO AIStor Client offers a built-in option that makes management of basic lifecycle policies more convinient than having to create and apply a lifecycle configuration file. This option will be explained below.

## Add rules

> [MinIO docs](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-add/)
    
    
    mc ilm rule add \
       --expire-days 90 \
       --noncurrent-expire-days 30 \
       <alias_name>/<bucket_name>

The command above will enable the following deletions:

Option | Description  
---|---  
Expiration: Days | 90 days after an object was created, it is either permanently deleted (no versioning), or a delete marker is added (versioning enabled/suspended).  
NoncurrentVersionExpiration | Note that our Object Storage only [supports the option](/storage/object-storage/supported-actions) `NoncurrentDays` for this data type.  
  
30 days after an object became a "noncurrent version" (replaced by a newer version), it is permanently deleted — unless [object lock](/storage/object-storage/faq/buckets-objects#what-is-the-difference-between-versioning-and-object-locking) is applied.  
  


## Add a delete marker

> [MinIO docs](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-add/)
    
    
    mc ilm rule add \
       --expire-delete-marker \
       <alias_name>/<bucket_name>

The command above will add the following:

Option | Description  
---|---  
ExpiredObjectDeleteMarker | If a delete marker is the only remaining version of an object and all noncurrent versions have been permanently deleted, the delete marker is also deleted.  
  


## View the lifecycle rules

> [MinIO docs](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-ls/)
    
    
    mc ilm rule ls <alias_name>/<bucket_name>

  


## Remove the lifecycle rules

> [MinIO docs](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-rm/)
    
    
    mc ilm rule rm --id "expiry" <alias_name>/<bucket_name>
    mc ilm rule rm --all --force <alias_name>/<bucket_name>

  


As long as the lifecycle rules are enabled, your objects will get deleted automatically.

  


**Next:**

  * [Versioning](/storage/object-storage/howto-protect-objects/protect-versioning)

  * [Object Lock: Legal Hold](/storage/object-storage/howto-protect-objects/protect-object-lock-legal-hold)




###### Table of Contents

  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle-built-in/#add-rules)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle-built-in/#add-a-delete-marker)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle-built-in/#view-the-lifecycle-rules)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle-built-in/#remove-the-lifecycle-rules)
