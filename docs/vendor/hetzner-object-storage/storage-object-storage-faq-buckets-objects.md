<!-- Source: https://docs.hetzner.com/storage/object-storage/faq/buckets-objects/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)
  3. [Object Storage](/storage/object-storage/)



# Buckets & objects

Last change on 2024-09-23 • Created on 2024-09-23 • ID: ST-41A1B

## How can I access my Buckets?

For essential tasks, such as creating a Bucket, you can use the [Hetzner Console](https://console.hetzner.com/). To efficiently manage the files in your Buckets and fully leverage all the features Object Storage offers, you need to use the Hetzner S3 API via an Amazon S3 compatible tool. It is possible to use the API directly, but this is not recommended as you would have to generate the signature yourself, making it quite complicated. Here are your options summarized:

> You need an access key and a secret key to use the S3 API. You can create those via [Hetzner Console](https://console.hetzner.com/). By default, you can use each access key & secret key pair to access **every** Bucket within the same project.

  * Amazon S3 REST API with Hetzner S3 endpoint
  * Tools that support an Amazon S3 compatible API (e.g. [S3cmd](https://github.com/s3tools/s3cmd) or [MinIO AIStor](https://docs.min.io/aistor/reference/cli/))
  * Hetzner Console (only essential tasks)



For detailed instructions on how to create and manage Buckets via an Amazon S3 compatible API tool or the Hetzner Console, navigate to `Object Storage` » `Getting Started` in the left menu bar and select your preferred option.

If you set the Bucket visibility to `public`, you can access your files via the URL in a web browser.

## Who can make changes to Buckets?

Via the [Hetzner Console](https://console.hetzner.com/), all **members** and above have permission to make changes to Buckets (add / delete Buckets).

Via the S3 API, basically anyone can upload / delete files — even someone without a Hetzner account.

  * If you set your Bucket visibility to `private`, you just need to give anyone who needs access an access key and a secret key. Note that a private Bucket can include public objects if the access permissions are customized accordingly.

  * If you set your Bucket visibility to `public`, you don't even need to provide access keys and secret keys for read access. Anyone who knows the Bucket URL and the file name can view and download those files as they want (file listing remains denied). Write access (e.g. add files) still requires an access key and a secret key.




## How can I delete my Bucket?

> Note that you are charged for every hour you have at least one active Bucket, even if it is empty (see "[How do I cancel my Object Storage?](/general/billing-and-account-management/cancellation/cancellations-hetzner-console#canceling-object-storage)").

To protect data from getting deleted by accident, it is not possible to delete a Bucket that contains complete objects.

Requirements to delete a Bucket:

  * Empty — does not contain any complete objects or directory marker objects. If a Bucket contains [leftover parts](/storage/object-storage/faq/general#why-are-the-total-file-count-and-total-size-in-the-bucket-overview-higher-than-what-is-visible-in-the-object-overview) from multipart uploads that are either still in progress or have been aborted, it will still be deleted as long as their total number does not exceed 1000. This exception does not apply when deleting an entire project. In this case, all Buckets in the project must be completely empty and therefore cannot contain any leftover parts.
  * Protection on Hetzner Console for this Bucket is disabled



To empty a large Bucket, we recommend deleting the data via Lifecycle Policies rather than deleting it manually via a S3 compatible tool. You can find two example lifecycle policies below.

> Before you permanently delete all data, run a dry run to confirm which data will be lost.  
>  Note that `aws s3 rm` does not include old versions or incomplete multipart uploads.
>     
>     
>     mc rm --dry-run --recursive --versions <alias_name>/<bucket_name>
>     mc rm --dry-run --recursive --incomplete <alias_name>/<bucket_name>
>     aws s3 rm --dryrun --recursive s3://<bucket_name>
> 
> To manually delete incomplete multipart uploads via the AWS CLI or S3cmd, see the FAQ entry "[How do I delete leftover parts from an aborted multipart upload?](/storage/object-storage/faq/buckets-objects/#how-do-i-delete-leftover-parts-from-an-aborted-multipart-upload)".

  


Below are two examples of a lifecycle policy that deletes all data from a Bucket:

Click here if versioning is disabled

> For expiration date, set the current day `YYYY-MM-DD` (e.g. `2025-12-31`) and the current time `T00:00:00Z` (e.g. `T23:59:00Z`)
    
    
    {
     "Rules": [{
        "ID": "expiry",
        "Status": "Enabled",
        "Prefix": "",
    
        "Expiration": {
          "Date": YYYY-MM-DDT00:00:00Z
        },
        "AbortIncompleteMultipartUpload": {
          "DaysAfterInitiation": 1
        }
      }]
    }

This lifecycle policy enforces the following rules:

  * Delete all objects at the exact time you set for the expiration date.
  * Delete leftover parts from any incomplete multipart uploads that have been in progress for over a day.

  
Click here if versioning is enabled or suspended

> For expiration date, set the current day `YYYY-MM-DD` (e.g. `2025-12-31`) and the current time `T00:00:00Z` (e.g. `T23:59:00Z`)
    
    
    {
     "Rules": [{
        "ID": "expiry",
        "Status": "Enabled",
        "Prefix": "",
    
        "Expiration": {
          "Date": YYYY-MM-DDT00:00:00Z
        },
        "NoncurrentVersionExpiration": {
          "NoncurrentDays": 1
        },
        "AbortIncompleteMultipartUpload": {
          "DaysAfterInitiation": 1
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

This lifecycle policy enforces the following rules:

  * Convert the latest version of all objects into noncurrent versions and replace them with a delete marker at the exact time you set for the expiration date.
  * Delete any versions that have been noncurrent for at least one day.
  * Delete all delete markers that are the only remaining version of an object.
  * Delete leftover parts from any incomplete multipart uploads that have been in progress for over a day.



As the latest version of an object becomes noncurrent before it is permanently deleted, there is a one-day delay between the expiration date of the latest versions and their complete removal from the Bucket.

## Are there folders in a Bucket?

No. In S3-compatible Object Storage, everything is stored as an object. This includes objects whose names end in a trailing `/` (directory marker objects).
    
    
    example-bucket/
    ├── item-1.txt   » Object 1
    └── item-2/      » Object 2

To help organize objects, they are often named using common prefixes. Many user interfaces group objects by common prefixes, which creates a directory-like view even though no actual folders exist. However, this hierarchy is purely visual. In reality, each item is an independent object identified by its full key.
    
    
    Object Storage (S3-compatible)                  User Interface View
    ------------------------------------------      ---------------------- 
    example-bucket/                                 example-bucket/
    ├── file-1.txt                  » Object 1      ├── file-1.txt
    │                                               ├── this/is/a/prefix/
    ├── this/is/a/prefix/file-2.txt » Object 2      │   ├── file-2.txt
    ├── this/is/a/prefix/file-3.txt » Object 3      │   └── file-3.txt
    ├── one/more/prefix/            » Object 4      ├── one/more/prefix/
    ├── one/more/prefix/file-4.txt  » Object 5      │   └── file-4.txt
    └── another/prefix/             » Object 6      └── another/prefix/
                                                         ── empty ──

> Click here to view note about directory marker objects No directory marker object exists | Directory marker object exists  
> ---|---  
>       
>     
>     example-bucket/
>     ├── prefix/file-1.txt   » Object 1
>     └── prefix/file-2.txt   » Object 2
> 
> | 
>     
>     
>     example-bucket/
>     ├── prefix/file-1.txt   » Object 1
>     ├── prefix/file-2.txt   » Object 2
>     └── prefix/             » Object 3  
>   
> If all objects sharing the same prefix are deleted, the prefix no longer exists in the Bucket's object listing. As a result, the user interface will no longer display a folder for that prefix.  | If all objects sharing the same prefix are deleted, except for the directory marker object, the prefix still exists. As a result, the user interface displays an empty folder.   
  
  


To delete a Bucket, it has to be empty — meaning it must not contain any complete objects. If your Bucket contains any directory marker objects (objects whose names end with a trailing `/` and are therefore displayed as folders), remember to delete those objects as well.

## How do I upload an entire directory at once?

This depends on the S3-compatible tool you're using, so we recommend reading their documentation. With the MinIO AIStor Client, for example, you could use this command:
    
    
    mc mirror example_directory <alias_name>/<bucket_name>
    
    
    example_directory
    ├── file1
    ├── file2
    └── file3

This will automatically upload `file1`, `file2`, and `file3` to your Bucket.

## Can I edit a file after uploading it to a Bucket?

No, with Object Storage you cannot edit files because objects are immutable. To "update" a file, you need to upload the new version as a new object. If you use the same object name, it will automatically overwrite the existing object.

## What Bucket names are allowed?

The name has to be:

  * Valid as per [RFC 1123](https://datatracker.ietf.org/doc/html/rfc1123) (see "2.1 Host Names and Numbers")
  * Not formatted as IP address (e.g. `203.0.113.1`)
  * Unique amongst all Hetzner Object Storage users and across all locations



The name needs to be **unique**. This means that two different Buckets cannot share the same name, regardless of their location. This rule applies Hetzner-wide, across all locations. If another customer already has a Bucket with the name that you would prefer, you will have to come up with another name.

The Bucket name will be part of the Bucket URL, which is why it has to adhere to the host name requirements. Some of the rules include:

  * You can use the alphabet (a-z), digits (0-9), minus sign (-)
  * No period (.)
  * No blank or space characters
  * No upper case characters
  * The first character must be an alpha character or a digit
  * The last character must not be a minus sign
  * Between 3-63 characters are allowed



Note that it is NOT possible to change the name once the Bucket is created.

## What object names are allowed?

When you name an object, you should note the following rules:

  * Up to 1024 Bytes (equivalent to 1024 US-ASCII characters)
  * You can use the alphabet (a-z) and digits (0-9)
  * You can use special characters, e.g. `!` `-` `.` `*` `'` `(` and `)`.
  * You can use UTF-8 characters. Note that those characters could cause issues.
  * You cannot use `admin` as the leading prefix. However, using `admin` as a subdirectory is allowed.  
~~`admin/files/example.txt`~~  
`files/admin/example.txt`



In Buckets, it is not possible to add directories or subdirectories. To get a hierarchical structure, you would need to add `/` to the object name.

Examples:

  * `website/images/example1.jpg`
  * `website/images/example2.jpg`
  * `backup/snapshot.bak`
  * `backup/mysqldump.dmp`



## How long are Bucket names blocked from being re-used after deletion?

When a Bucket is deleted, the ability to re-use its name depends on the owner of the project:

Project owner | Description  
---|---  
Same project owner | After a Bucket is deleted in a project, you can immediately re-use its name in any project that shares the same project owner — provided you have the necessary permissions to create a new Bucket.  
Different project owner | 14 days after deletion and provided the name has not been re-used, the name becomes available to everyone.  
  
**Example:**

  


**Owner

* * *

Member(s)**

**Project A**

Max Mustermann

* * *

John Doe

**Project B**

Max Mustermann

* * *

Jos Bleau

**Project C**

John Doe

* * *

Max Mustermann  
Jos Bleau

  


Let's assume John Doe deletes a Bucket in Project A. The owner of Project A is Max Mustermann. The Bucket name immediately becomes available for re-use in all projects that also have Max Mustermann as the owner — in the example above Project A and Project B.

  * **Project A:** Max Mustermann and John Doe can immediately re-use the name in this project.
  * **Project B:** Max Mustermann and Jos Bleau can immediately re-use the name in this project.
  * **Project C:** Because the owner is different, no one can re-use the name in this project until the blocking period is over.



## Are Buckets moveable between projects?

It is not currently possible to move Buckets from one project to another. If you need to move data between projects, you will need to create a new Bucket in the target project and copy the objects using tools such as [rclone](https://rclone.org/) or similar.

## How do I protect my Bucket from being deleted by accident?

You can protect your Buckets with the feature `Protection` on Hetzner Console. The `Protection active` property prevents deletion. Before you can delete a protected Bucket, you have to first disable this property.

In Hetzner Console, protected Buckets are indicated by a lock icon on the list view.

> This feature only prevents the deletion of the Bucket itself, not the objects it contains. How do I protect my objects from getting deleted by accident? describes how you can prevent that.

## Why should I wait a moment before uploading objects after making changes to a Bucket configuration?

Some configuration changes of a Bucket are not effective immediately in the entire Object Storage.

Within the first 15 minutes, the behavior can be inconsistent due to the gradual application of configuration changes. Some requests may already use the new configuration, while others may not ("flapping"). After this period, "consensus" is reached at the latest, and requests are handled consistently again.

Affected:

  * Enabling or suspending [object versioning](/storage/object-storage/howto-protect-objects/protect-versioning/)
  * Enabling or changing [object locking](/storage/object-storage/faq/buckets-objects/#how-do-i-enable-object-locking) settings (legal hold and retention)
  * Applying [CORS policies](/storage/object-storage/howto-protect-objects/cors/)
  * Enabling Access control lists (ACLs)



If you upload objects immediately, they may still be processed according to the previous configuration. An object may not be versioned, or not receiving a retention policy. The upload itself will still be acknowledged with the expected status. Therefore, the issue is not immediately noticeable.

**Our recommendation:** Wait at least 15 minutes after each change to a Bucket configuration.

If you configure Buckets automatically, e.g. using Terraform or custom scripts, insert an appropriate delay between the configuration change and the next object upload. The best approach is to configure a Bucket fully before using it in production.

Since reading a changed asset before this period has passed can return outdated information, it can be problematic, for example, when using Terraform with a consecutive run that checks whether the change has already been applied.

## How do I protect my objects from getting deleted by accident?

> Please note that we only store data while a contractual relationship is active, as explained in [this FAQ entry](/storage/object-storage/faq/buckets-objects/#what-happens-to-my-data-with-object-lock-compliance-mode-upon-account-termination).

Manually deleting objects by accident is not the only risk. When you upload a new object with the same name as an existing one in the Bucket, the existing object is automatically deleted and replaced by the new object. If you're not careful with your naming scheme, you might end up losing important data by accident.

To protect objects from getting deleted automatically, you can use versioning.

To protect objects from getting deleted manually, you can use object locking. Note that you must enable object locking when you create the Bucket, otherwise you won't be able to use it. To enable object locking during Bucket creation, you can use Hetzner Console or an S3-compatible tool as explained in [this how-to guide](/storage/object-storage/howto-protect-objects/protect-object-lock-legal-hold).

This gives you the following options to choose from:

> For more information on each option, see these Amazon S3 articles: [Versioning](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html), [Retention](https://docs.aws.amazon.com/AmazonS3/latest/userguide/batch-ops-retention-date.html), [Legal Hold](https://docs.aws.amazon.com/AmazonS3/latest/userguide/batch-ops-legal-hold.html)

**Versioning**

Automatic deletion disabled,  
manual deletion allowed.

  
  
  


**Object Lock**

Versioning automatically enabled,  
manual deletion disabled.

  
  
  


**Legal Hold**

**Retention**

  * Governance Mode
  * Compliance Mode



## How do I enable object locking?

> Note that it takes a few minutes for these changes to apply. For more information, see this FAQ entry.  
>  Also note that we only store data while a contractual relationship is active, as explained in [this FAQ entry](/storage/object-storage/faq/buckets-objects/#what-happens-to-my-data-with-object-lock-compliance-mode-upon-account-termination).

Object lock needs to be enabled during Bucket creation. It is required to setup legal hold and retention.

It is not possible to enable object lock on a Bucket that was already created without object lock.

  * **Hetzner Console**

When you create a new Bucket, you can set the status of "Object Lock" to `Enabled`.


  


  * **CLI or curl**

In the command to create a new Bucket, you need to add a header or flag that enables object locking (e.g. `--object-lock-enabled-for-bucket` with AWS CLI or `--with-lock` with the MinIO AIStor Client).




## What is the difference between versioning and object locking?

**Versioning** allows you to disable automatic deletion of objects. Each object is automatically assigned a version ID, which allows you to keep several versions of the same object in a single Bucket. If you upload an object with a name that already exists in the Bucket (e.g. `file_name.txt`), the existing object is not deleted; instead, the objects are distinguished via their version IDs. Manual deletion of objects is still possible.

**Object Locking** allows you to disable manual deletion of selected objects. With object locking, you can choose between the options "legal hold" and "retention". Legal hold protects an object from getting deleted until the legal hold is manually removed again. Retention protects an object from getting deleted until a specified time period has elapsed. Retention has two different modes: "Governance" and "Compliance".

  


All options in direct comparison:

| Automatic deletion | Manual deletion | Objects with the same name  
---|---|---|---  
**Versioning** | disabled | allowed | Objects are distinguished via their version ID.  
**Legal Hold** | Versioning is automatically enabled and you cannot disable it. | To delete an object, you first have to remove the legal hold. This does not require any special permissions, but it adds an extra step that can help prevent accidental deletion. | Because versioning is automatically enabled, a new object with a different version ID is added. You will need to enable the legal hold again for the new object.  
**Retention**  
(Governance Mode) | Versioning is automatically enabled and you cannot disable it. | Only users with special permissions can end the retention period earlier and delete the object before the original retention period ended. | Because versioning is automatically enabled, a new object with a different version ID is added. You will need to set retention again for the new object.  
**Retention**  
(Compliance Mode) | Versioning is automatically enabled and you cannot disable it. | No one can end the retention period earlier and it is not possible to delete the object before the retention period ended. | Because versioning is automatically enabled, a new object with a different version ID is added. You will need to set retention again for the new object.  
  
## Can I delete objects when Object Lock or Versioning is enabled?

> Note that it takes a few minutes for these changes to apply. For more information, see this FAQ entry.

Whether or not you can delete an object depends on the features that are enabled. Note that Buckets with Object Lock always have versioning enabled and it is not possible to disable it. With versioning enabled, there are two different ways to delete an object:

  * **Delete marker**

If you don't specify a version ID, a delete marker with a unique version ID is added as the new latest version and the object is treated as if it was actually deleted.

  * **Permanent delete**

If you specify a version ID, the object with that specific version ID is deleted irrevocably.




> Click here to view an example
> 
> In the example below, the following objects get deleted:
> 
>   * example.txt No version specified
>   * image.png Version: 4564564
> 

> 
> **Before**
> 
> example.txt `latest`   
> Version: 1234567
> 
>   
> 
> 
> example.txt `noncurrent`   
> Version: 8989898
> 
> * * *
> 
> image.png `latest`   
> Version: 4564564
> 
>   
> 
> 
> image.png `noncurrent`   
> Version: 2102102
> 
> 

> 
> **After**
> 
> example.txt `delete-marker`   
> Version: 6565665
> 
>   
> 
> 
> example.txt `noncurrent`   
> Version: 1234567
> 
>   
> 
> 
> example.txt `noncurrent`   
> Version: 8989898
> 
> * * *
> 
> image.png `latest`   
> Version: 2102102
> 
> 

> 
>   
> 

If you want to delete an object in a Bucket that has Object Lock enabled, check if retention or legal hold are enabled:

**Scenario 1**

**Versioning**  
**Retention**  
**Legal Hold**

`enabled`  
`disabled`  
`disabled`

* * *

Yes, it is possible to delete an object (both delete marker and permanently). 

**Scenario 2**

**Versioning**  
**Retention**  
**Legal Hold**

`enabled`  
`disabled`  
`enabled`

* * *

No, it is not possible to delete an object permanently until the legal hold was disabled.   
  
However, it is possible to add a delete marker. 

  


**Scenario 3**

**Versioning**  
**Retention(Governance)**  
**Legal Hold**

`enabled`  
`enabled`  
`disabled`

* * *

Yes, it is possible to delete an object. You can add a delete marker at any time.   
  
To delete an object permanently, you need: 

  * Permissions to bypass governance mode
  * A `bypass-governance-retention` flag / header in the delete request



**Scenario 4**

**Versioning**  
**Retention(Compliance)**  
**Legal Hold**

`enabled`  
`enabled`  
`disabled`

* * *

No, it is not possible to delete an object permanently until the retention period is over. Neither is it possible to end the retention period prematurely or overwrite it.   
  
However, it is possible to add a delete marker. 

## What happens to my data with object lock (compliance mode) upon account termination?

What happens to objects for which the compliance retention period is still ongoing if my account or the object storage product is terminated, e.g. due to late payment or the account being suspended for misuse? Will my data be retained until the end of the specified retention period?

As a general rule, if you wish to store data with us for which you are required to comply with legally mandated retention periods, you are responsible for ensuring that these periods are maintained.

We do not offer any products that are specifically designed for the storage of data in accordance with, for example, GoBD (Principles for the proper maintenance and storage of books, records, and documents in electronic form, and for data access).

A mandatory retention period under the law does not mean that we are required to continue storing your data beyond the end of the contract.

This also applies if you have activated a retention period for your data (e.g. by enabling compliance mode). Object Locking ensures, from a technical perspective, that data within a bucket cannot be deleted or altered prematurely. However, it does not automatically extend your contract with us.

A termination of the contract is possible at any time, even before the end of the configured retention period.

In the event of late payment, your account will initially be suspended following a multi-stage reminder procedure. This suspension will be lifted once the full outstanding amount has been received.

If payment is still not received, your contract will ultimately be terminated.

Once the contract has been terminated, we will permanently delete all your stored data in accordance with [our internal data deletion policies](/general/security-and-identify/technical-and-organizational-measures/#toms-details--transfer-control), even if you had activated Object Locking or Retention.

Therefore, please ensure that you have downloaded or otherwise backed up any data that you still require in good time. In any case, it is always advisable to back up data stored with us outside of our systems (see clause 5.5 of our [General Terms and Conditions](/legal/terms-and-conditions/)).

## Does the visibility setting apply to all objects within a Bucket?

When you set the visibility to `public` during Bucket creation, we will automatically apply access policies that allow read access to all objects within the Bucket.

When you set up your own access policies, you have the option to exclusively allow read access to objects with a certain prefix (`bucket_name/prefix/*`) instead of allowing read access to all objects within the Bucket (`bucket_name/*`).

When you use a client like WinSCP, for example, you might have the option to set access permissions for individual objects. In this case, you could end up with public objects in a Bucket that is marked as "private". To avoid surprises, carefully consider any changes you make to the visibility of individual objects, and document these changes accordingly or track them in another way.

Note, however, that it is not recommended to change the visibility to `public` after you already added data to your Bucket. If you have to do it, double-check the contents of your Bucket and remove any sensitive data before setting the visibility to `public`.

The best practice is to only set empty Buckets to `public` and add data afterwards.

## Is it possible to change the visibility of existing Buckets?

Yes, this is possible. You can change the visibility via Hetzner Console or via a S3-compatible tool.

To change the visibility via Hetzner Console, navigate to "Object Storage" and select the three dots next to your Bucket. Next, click on "Reset visibility/policy" and set it to either "Private" or "Public".

* * *

The default visibility of every Bucket is "private". To grant access permissions, Object Storage uses access policies. The policies are defined in a JSON file which is applied to the Bucket.

In other words, the access policies automatically overwrite the default visibility, which is always "private".

  * If you set the Bucket visibility to "public" during Bucket creation, we create and apply the access policies for you.
  * If you set the Bucket visibility to "private" during Bucket creation, no access policies are added.



**Bucket** `A`  
`private`

_Default visibility:_
* private

**Bucket** `B`  
`public`

_Default visibility:_
* private

  
  
  


_Access policies:_
* Allow GET

  


How to change the visibility of a Bucket via a S3-compatible tool:

  * `private` to `public`: Add your own access policies
  * `public` to `private`: Delete existing access policies



Instead of going fully private or fully public, you can apply access policies that simply restrict access (for example to certain IPs).

> **Note:** If you restrict access to specific access keys, our frontend will no longer be able to retrieve the objects from this Bucket and list them in Hetzner Console, resulting in an error message.

For more information about policies and available access restrictions, check out the Amazon articles "[Policies and permissions in Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-policy-language-overview.html)" and "[Examples of Amazon S3 bucket policies](https://docs.aws.amazon.com/AmazonS3/latest/userguide/example-bucket-policies.html)".

The command to apply the policies depends on the S3-compatible tool you're using, so we recommend reading their documentation (e.g. [MinIO AIStor Client](https://docs.min.io/aistor/reference/cli/mc-anonymous/))

## Can I access a private Bucket via a web browser?

If you want to share individual files from a Bucket with someone who doesn't have their own S3 credentials, you can presign the URL to the file with your own S3 credentials and share the resulting URL. With the presigned URL, anyone can download the file via a web browser or tools like `curl` or `wget` without having to provide their own S3 credentials. You can set a time for how long this presigned URL should be valid. After that time, you can no longer use the presigned URL to access the file.

The command to sign a URL depends on the S3-compatible tool you're using (e.g. [MinIO AIStor Client](https://docs.min.io/aistor/reference/cli/mc-share/), [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3/presign.html), [rclone](https://rclone.org/commands/rclone_link/)). With the MinIO AIStor Client, AWS CLI and S3cmd, for example, you could use these commands:
    
    
    mc share download <alias-name>/<bucket-name>/<file-name> --expire 12h34m56s # hours, minutes, seconds (default 168h = 7 days)
    s3cmd signurl s3://<bucket-name>/<file-name> 1765541532           # use https://epochconverter.com/ to convert the time
    aws s3 presign s3://<bucket-name>/<file-name> --expires-in 60480  # number of seconds (default 3600 seconds = 1 hour)

You can find instruction on how to apply lifecycle policies in the how-to guide "[Applying lifecycle policies](/storage/object-storage/howto-protect-objects/manage-lifecycle)".

With the MinIO AIStor Client, you can automatically create several presigned URLs at once by not specifying a file name, which means you don't have to create those URLs one by one.

Example:
    
    
    <bucket-name>
    ├─ example-file-1
    └─ example-file-2
    
    
    mc share download <alias-name>/<bucket-name>

With the example above, you will get two signed URLs — one for `example-file-1` and one for `example-file-2`.

## Can I assign a custom domain name / CNAME to a Bucket?

This functionality is currently not available, but we may add it in the future.

With a CNAME record, the DNS provider solely points the request to the specified Bucket domain. The DNS provider does not and cannot change the request itself. This means, when we receive a request that was pointed to us via a CNAME record, the host header — which specifies the requested domain name — is still the original domain, meaning your own custom domain. Since Object Storage does not know your domain, the request will fail.

However, you can set the host header to the Bucket domain, when you forward the custom domain via your own reverse proxy or via different options:

  * [Custom domain with S3 Proxy](/storage/object-storage/howto-configurations/domain-s3-proxy)
  * [Custom domain with NGINX reverse proxy](/storage/object-storage/howto-configurations/domain-nginx)
  * [Custom domain with CNAME](/storage/object-storage/howto-configurations/domain-cname)



## What are lifecycle policies and how do I use them?

With [lifecycle policies](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-expire-general-considerations.html), you can:

  * Define a [timestamp or a time period](https://docs.aws.amazon.com/AmazonS3/latest/API/API_LifecycleExpiration.html) after which objects expire (e.g. 30 days after creation). Expired objects are automatically deleted. When you apply lifecycle policies to a Bucket, the rules apply to all objects — existing and new.

  * Define a [time period](https://docs.aws.amazon.com/AmazonS3/latest/API/API_AbortIncompleteMultipartUpload.html) after which "leftover" parts from an aborted multipart upload are automatically deleted. Without this lifecycle rule, these fragments will remain in your Bucket and utilize storage until you remove them.




For a step-by-step guide on how to apply lifecycle policies to a Bucket, you can follow this how-to: "[Applying lifecycle policies](/storage/object-storage/howto-protect-objects/manage-lifecycle)".

Note that expiry of fully uploaded objects behaves differently, depending on the versioning status:

> A [delete marker](https://docs.aws.amazon.com/AmazonS3/latest/userguide/DeleteMarker.html) is an empty object (no data associated with it) that has a key (object name) and a version ID. A delete marker is seen as the latest version of an object and it is treated as if the object is deleted.

| **Expiration**  
[learn more](https://docs.aws.amazon.com/AmazonS3/latest/API/API_LifecycleExpiration.html) | **Noncurrent Version Expiration**  
[learn more](https://docs.aws.amazon.com/AmazonS3/latest/API/API_NoncurrentVersionExpiration.html) | **Expired Object Delete Marker**  
[learn more](https://docs.aws.amazon.com/AmazonS3/latest/API/API_LifecycleExpiration.html)  
---|---|---|---  
**No versioning** | After an object expired, it is permanently deleted. | n/a | n/a  
**Versioning enabled** | Only applies to the latest version of an object. After the latest version of an object expired, it becomes a "noncurrent version". A delete marker with a unique version ID is added as the new latest version and it is treated as if the object was actually deleted. | X days after an object became a "noncurrent version" (replaced by a newer version), it is permanently deleted — unless object lock is applied. | If a delete marker is the only remaining version of an object and all noncurrent versions have been permanently deleted, the delete marker is also deleted.  
**Versioning suspended** | Only applies to the latest version of an object. After the latest version of an object expired, it becomes a "noncurrent version". A delete marker with version ID "null" is added as the new latest version and it is treated as if the object was actually deleted. If any of the existing versions already has the version ID "null", this existing object is automatically permanently deleted (see this FAQ .)  
  
> Click here to view an example
> 
> **Versioning disabled**
> 
>   * Object A  
> Created: 31 days ago
> 

> 
>   * Object B  
> Created: 18 days ago
> 

> 
> **Versioning enabled**
> 
>   * Object C `latest`  
> Created: 44 days ago
> 

> 
>   * Object C `noncurrent`  
> Created: 94 days ago  
> Noncurrent since: 44 days ago
> 

> 
> **Versioning suspended**
> 
>   * Object D `delete-marker`  
> Created: 91 days ago
> 

> 
>   * Object E `latest`  
> Created: 31 days ago  
> Version ID: null
> 

> 
>   
> 
> 
> Let's apply the following example lifecycle configuration:
>     
>     
>     {
>      "Rules": [{
>         "ID": "expiry",
>         "Status": "Enabled",
>         "Prefix": "",
>     
>         "Expiration": {
>           "Days": 30
>         },
>         "NoncurrentVersionExpiration": {
>           "NoncurrentDays": 15
>         }
>       },
>       {
>         "ID": "deletemarker",
>         "Status": "Enabled",
>         "Prefix": "",
>     
>         "Expiration": {
>           "ExpiredObjectDeleteMarker": true
>         }
>       }]
>     }
> 
> After this lifecycle configuration is applied, the Buckets will look like this:
> 
> **Versioning disabled**
> 
>   * Object B  
> Created: 18 days ago
> 

> 
> **Versioning enabled**
> 
>   * Object C `delete-marker`  
> Created: 1 day ago
> 

> 
>   * Object C `noncurrent`  
> Created: 44 days ago  
> Noncurrent since: 1 day ago
> 

> 
> **Versioning suspended**

  


## How do I delete leftover parts from an aborted multipart upload?

To prevent leftover parts from accumulating unnoticed and taking up more storage space, you can set up lifecycle policies to delete them automatically. If you prefer more control over which data is deleted, you can manually remove them instead.

  * **Automatic deletion via lifecycle policy**

In lifecycle policies, you can set `AbortIncompleteMultipartUpload`. Its value defines after how many days the "leftover" parts of an aborted multipart upload should automatically get deleted. For more information, see:

    * [FAQ » What are lifecycle policies and how do I use them?](/storage/object-storage/faq/buckets-objects/#what-are-lifecycle-policies-and-how-do-i-use-them)
    * [How-To » Applying lifecycle policies](/storage/object-storage/howto-protect-objects/manage-lifecycle/)
  * **Manual deletion**

The commands depend on the S3-compatible tool you're using, so we recommend reading their documentation. With the [S3cmd](https://s3tools.org/usage) and the [AWS CLI](https://docs.aws.amazon.com/cli/latest/reference/s3api/abort-multipart-upload.html), for example, you could use these commands:

    * **List ongoing or aborted multipart uploads**

> Copy the upload ID from the output.
          
          s3cmd multipart s3://<bucket_name>
          aws s3api list-multipart-uploads --bucket <bucket_name>

    * **List parts of a multipart upload**
          
          s3cmd listmp s3://<bucket_name>/example.zip <upload_id>
          aws s3api list-parts --bucket <bucket_name> --key example.zip --upload-id <upload_id>

    * **Delete all parts of an aborted multipart upload**
          
          s3cmd abortmp s3://<bucket_name>/example.iso <upload_id>
          aws s3api abort-multipart-upload --bucket <bucket_name> --key example.zip --upload-id <upload_id>




## How do I mount a Bucket in a local filesystem?

In general, we recommend sticking to native S3 protocols to avoid latency — and thus performance — issues. We strongly advise against using tools that provide a filesystem translation layer on top of S3-compatible object storage (such as JuiceFS, SeaweedFS or s3fs).

To learn more about what our Object Storage is suitable for, see "[Which use cases and workloads are a good fit for Object Storage?](/storage/object-storage/faq/general/#which-use-cases-and-workloads-are-a-good-fit-for-object-storage)"

## Can I check the storage and network utilization via API?

No. Currently, we provide only an S3-compatible API for managing Buckets and their data. A dedicated API for Hetzner-specific features — such as generating S3 credentials or checking storage and traffic usage — is not yet available.

###### Table of Contents

  * [](/storage/object-storage/faq/buckets-objects/#how-can-i-access-my-buckets)
  * [](/storage/object-storage/faq/buckets-objects/#who-can-make-changes-to-buckets)
  * [](/storage/object-storage/faq/buckets-objects/#how-can-i-delete-my-bucket)
  * [](/storage/object-storage/faq/buckets-objects/#are-there-folders-in-a-bucket)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-upload-an-entire-directory-at-once)
  * [](/storage/object-storage/faq/buckets-objects/#can-i-edit-a-file-after-uploading-it-to-a-bucket)
  * [](/storage/object-storage/faq/buckets-objects/#what-bucket-names-are-allowed)
  * [](/storage/object-storage/faq/buckets-objects/#what-object-names-are-allowed)
  * [](/storage/object-storage/faq/buckets-objects/#how-long-are-bucket-names-blocked-from-being-re-used-after-deletion)
  * [](/storage/object-storage/faq/buckets-objects/#are-buckets-moveable-between-projects)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-protect-my-bucket-from-being-deleted-by-accident)
  * [](/storage/object-storage/faq/buckets-objects/#why-should-i-wait-a-moment-before-uploading-objects-after-making-changes-to-a-bucket-configuration)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-protect-my-objects-from-getting-deleted-by-accident)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-enable-object-locking)
  * [](/storage/object-storage/faq/buckets-objects/#what-is-the-difference-between-versioning-and-object-locking)
  * [](/storage/object-storage/faq/buckets-objects/#can-i-delete-objects-when-object-lock-or-versioning-is-enabled)
  * [](/storage/object-storage/faq/buckets-objects/#what-happens-to-my-data-with-object-lock-compliance-mode-upon-account-termination)
  * [](/storage/object-storage/faq/buckets-objects/#does-the-visibility-setting-apply-to-all-objects-within-a-bucket)
  * [](/storage/object-storage/faq/buckets-objects/#is-it-possible-to-change-the-visibility-of-existing-buckets)
  * [](/storage/object-storage/faq/buckets-objects/#can-i-access-a-private-bucket-via-a-web-browser)
  * [](/storage/object-storage/faq/buckets-objects/#can-i-assign-a-custom-domain-name--cname-to-a-bucket)
  * [](/storage/object-storage/faq/buckets-objects/#what-are-lifecycle-policies-and-how-do-i-use-them)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-delete-leftover-parts-from-an-aborted-multipart-upload)
  * [](/storage/object-storage/faq/buckets-objects/#how-do-i-mount-a-bucket-in-a-local-filesystem)
  * [](/storage/object-storage/faq/buckets-objects/#can-i-check-the-storage-and-network-utilization-via-api)
