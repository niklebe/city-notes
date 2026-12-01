<!-- Source: https://docs.hetzner.com/storage/object-storage/supported-actions/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)



# List of supported actions

Last change on 2024-09-23 • Created on 2024-09-23 • ID: ST-010B8

Our Object Storage API offers basic compatibility with the standard Amazon S3 actions and data types:

  * [Amazon S3 actions](https://docs.aws.amazon.com/AmazonS3/latest/API/API_Operations.html)
  * [Amazon S3 data types](https://docs.aws.amazon.com/AmazonS3/latest/API/API_Types.html)



Notable exceptions:

Resource| Action|  Limitations  
---|---|---  
Buckets| Create| **Only these[Headers](https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html#API_CreateBucket_RequestParameters): **

  * x-amz-bucket-object-lock-enabled
  * x-amz-acl (allowed values: `private` `public-read`)

  
**Only this element in the CreateBucketConfiguration[XML Body](https://docs.aws.amazon.com/AmazonS3/latest/API/API_CreateBucket.html#API_CreateBucket_RequestBody): **

  * LocationConstraint

  
Encryption| **Only this[encryption type](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingEncryption.html):**

  * SSE-C

  
Request-Payment| Not supported  
Notifications  
Accelerate  
Website  
Analytics  
Intelligent Tiering  
Inventory  
Logging  
Metrics  
Ownership Controls  
Replication  
Tagging  
Objects| Copy of SSE-C encrypted objects| Not supported  
Restore  
Select Content  
Torrent  
GetObjectAttributes  
GetObjectAnnotation  
Conditional PUT/DELETE operations on versioned Buckets  
CopyObject| Only supported within the same Bucket.  
NoncurrentVersionExpiration| **Only this[option](https://docs.aws.amazon.com/AmazonS3/latest/API/API_NoncurrentVersionExpiration.html#API_NoncurrentVersionExpiration_Contents):**

  * NoncurrentDays

  
General| Custom domains for Buckets| Not supported  
CreateSession  
Bucket policy elements| [NotAction](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_elements_notaction.html)| Not supported  
  
  
  


Related how-to guides:

  * [Object Lock: Legal Hold](/storage/object-storage/howto-protect-objects/protect-object-lock-legal-hold)
  * [Object Lock: Retention](/storage/object-storage/howto-protect-objects/protect-object-lock-retention)
  * [Versioning](/storage/object-storage/howto-protect-objects/protect-versioning)
