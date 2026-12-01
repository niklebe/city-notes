<!-- Source: https://docs.hetzner.com/storage/object-storage/getting-started/creating-a-bucket/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)
  3. [Object Storage](/storage/object-storage/)



# Creating a Bucket

Last change on 2024-09-23 • Created on 2024-09-23 • ID: ST-761FB

> Our S3-compatible Object Storage provides you with storage capacity for saving data in "Buckets". See [full Object Storage overview](/storage/object-storage/overview).  
>  **Note:** Please verify that your use case/application is a good fit for our Object Storage product. For guidance, please consult the FAQ "[Which use cases and workloads are a good fit for Object Storage?](/storage/object-storage/faq/general/#which-use-cases-and-workloads-are-a-good-fit-for-object-storage)"

  


To create a new Bucket on your [Hetzner Console](https://console.hetzner.com/), please open your project and do the following:

  1. Go to **Object Storage** on the left menu bar

  2. Select **Create Bucket**

  3. Create your Bucket

**○ Location**  
This is where your Bucket will be located. For smaller projects, you can choose any location you prefer. For bigger projects we recommend choosing the closest location. 

**○ Name/URL**  
This will be the name of your Bucket. Please note that the name needs to be **unique**. This means that two different Buckets cannot share the same name, regardless of their location. This rule applies Hetzner-wide, across all locations. 

**○ Visibility**  
You can choose between "private" and "public".

     * **Private:** Everyone needs S3 keys to access your Bucket.
     * **Public:** You don't need S3 keys for read permissions (e.g. read or download data). You still need S3 keys for write permissions (e.g. add or delete data).



If you are happy with your settings, click on **Create & Buy now** to create the new Bucket.

  


**Next:**

  * [Generating S3 keys](/storage/object-storage/getting-started/generating-s3-keys)

  * [Using S3 compatible CLI tools](/storage/object-storage/getting-started/using-s3-api-tools)
