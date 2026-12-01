<!-- Source: https://docs.hetzner.com/storage/object-storage/howto-protect-objects/manage-lifecycle/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)
  3. [Object Storage](/storage/object-storage/)



# Applying lifecycle policies

Last change on 2024-10-28 • Created on 2024-10-28 • ID: ST-B7A33

To automatically delete objects after a set time period, you can use lifecycle policies. For more information about lifecycle policies, see the FAQ entry "[What are lifecycle policies and how do I use them?](/storage/object-storage/faq/buckets-objects#what-are-lifecycle-policies-and-how-do-i-use-them)".

The commands depend on the S3-compatible tool you're using. This getting started explains each step with example commands for the MinIO AIStor Client and the AWS CLI with a JSON file. For S3cmd, use an [XML file](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-configuration-examples.html) and see [the official S3cmd documentation](https://s3tools.org/usage).

> Note that the following commands might fail with older MinIO Client versions. Make sure you have the latest MinIO AIStor Client installed.

## Create a lifecycle configuration

Create a new file, e.g. `expiry.json`:

> (see [JSON Syntax](https://docs.aws.amazon.com/cli/latest/reference/s3api/put-bucket-lifecycle-configuration.html#examples:~:text=JSON%20Syntax))
    
    
    {
     "Rules": [{
        "ID": "expiry",
        "Status": "Enabled",
        "Prefix": "",
    
        "Expiration": {
          "Days": 90
        },
        "NoncurrentVersionExpiration": {
          "NoncurrentDays": 30
        },
        "AbortIncompleteMultipartUpload": {
          "DaysAfterInitiation": 10
        }
      },
      {
        "ID": "deletemarker",
        "Status": "Enabled",
        "Prefix": "",
    
        "Expiration": {
          "ExpiredObjectDeleteMarker": true
        }
      }]
    }

The configuration above will perform the following deletions:

Option | Description  
---|---  
Expiration: Days | 90 days after an object was created, it is either permanently deleted (no versioning), or a delete marker is added (versioning enabled/suspended).  
NoncurrentVersionExpiration | Note that our Object Storage only [supports the option](/storage/object-storage/supported-actions) `NoncurrentDays` for this data type.  
  
30 days after an object became a "noncurrent version" (replaced by a newer version), it is permanently deleted — unless object lock is applied.  
AbortIncompleteMultipartUpload | 10 days after a multipart upload was aborted, the "leftover" parts are automatically deleted.  
ExpiredObjectDeleteMarker | If a delete marker is the only remaining version of an object and all noncurrent versions have been permanently deleted, the delete marker is also deleted.  
  


## Apply the lifecycle configuration to your Bucket

  * [MinIO AIStor Client](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-import/)

> With the MinIO AIStor Client, you also have the option to set lifecycle rules directly [without a JSON file](https://min.io/docs/minio/linux/reference/minio-mc/mc-ilm-rule-add.html).
        
        mc ilm rule import <alias_name>/<bucket_name> < expiry.json

  

  * [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/put-bucket-lifecycle-configuration.html)
        
        aws s3api put-bucket-lifecycle-configuration --bucket <bucket_name> --lifecycle-configuration  file://expiry.json


  


## View the lifecycle rules

  * [MinIO AIStor Client](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-ls/)
        
        mc ilm rule ls <alias_name>/<bucket_name>

  

  * [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/get-bucket-lifecycle-configuration.html)
        
        aws s3api get-bucket-lifecycle-configuration --bucket <bucket_name>


  


## Remove the lifecycle rules

  * [MinIO AIStor Client](https://docs.min.io/aistor/reference/cli/mc-ilm-rule/mc-ilm-rule-rm/)
        
        mc ilm rule rm --id "expiry" <alias_name>/<bucket_name>
        mc ilm rule rm --all --force <alias_name>/<bucket_name>

  

  * [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/delete-bucket-lifecycle.html)

Delete all rules:
        
        aws s3api delete-bucket-lifecycle --bucket <bucket_name>

If you want to delete individual rules, you can save the current rules in `lifecycle.json` with the command below, edit the rules, and apply the new lifecycle configuration as explained in step 2.
        
        aws s3api get-bucket-lifecycle-configuration --bucket <bucket_name> --output json > lifecycle.json


  


As long as the lifecycle rules are applied, you're objects should get deleted automatically.

  


**Next:**

  * [Versioning](/storage/object-storage/howto-protect-objects/protect-versioning)

  * [Object Lock: Legal Hold](/storage/object-storage/howto-protect-objects/protect-object-lock-legal-hold)




###### Table of Contents

  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle/#create-a-lifecycle-configuration)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle/#apply-the-lifecycle-configuration-to-your-bucket)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle/#view-the-lifecycle-rules)
  * [](/storage/object-storage/howto-protect-objects/manage-lifecycle/#remove-the-lifecycle-rules)
