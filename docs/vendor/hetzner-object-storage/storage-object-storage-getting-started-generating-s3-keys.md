<!-- Source: https://docs.hetzner.com/storage/object-storage/getting-started/generating-s3-keys/ -->
<!-- Fetched: 2026-12-01 -->

__

  1. [Docs](/)
  2. [Storage](/storage/)
  3. [Object Storage](/storage/object-storage/)



# Generating S3 keys

Last change on 2024-09-23 • Created on 2024-09-23 • ID: ST-63926

To generate S3 credentials on your [Hetzner Console](https://console.hetzner.com/) account, please open your project and do the following:

  1. Go to **Security** on the left menu bar

  2. Go to **S3 Credentials** on the upper menu bar and select **Generate credentials**

  3. Create your S3 credentials

     * Enter a description in the text box.
  4. Copy your S3 credentials

     * In the top text box, you can see your access key.

     * In the bottom text box, you can see your secret key.

**Warning:** It is not possible to view the secret key again once the window has been closed! Make sure you save the key locally before you close it.




You now have S3 credentials. Note: It is not possible to share S3 credentials across multiple projects unless you set up appropriate bucket policies (see "[How do I restrict access per key?](/storage/object-storage/faq/s3-credentials/#how-do-i-restrict-access-per-key)"). Without bucket policies, you need to create separate credentials for each project.

  


**Next:**

  * [Using S3 compatible CLI tools](/storage/object-storage/getting-started/using-s3-api-tools)

  * [Creating a Bucket](/storage/object-storage/getting-started/creating-a-bucket)
