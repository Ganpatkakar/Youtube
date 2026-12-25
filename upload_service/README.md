#  Upload Service
This project will handle the video uploading, video chunking, and S3 service integration for storing the uploaded videos.
This is Java Spring Boot project which will expose Rest APIs for the client to upload the video.
1. Video upload API's (3 Rest APIs to upload the video)
  1.1 S3 initiate multipart upload API to get the upload ID
  1.2 S3 upload part API to upload each chunk of the video with the upload ID
  1.3 S3 complete multipart upload API to complete the upload
2. Services
  2.1 Once the video is uploaded then we will upload the video related metadata into the database. The metadata will contain the following information:
    2.1.1 Video title
    2.1.2 Video description
    2.1.3 Video URL (S3 URL)
    2.1.4 Video upload date
    2.1.5 Video upload user ID
  2.2. We will kafka messaging to upload the video chunks parallely. The video chunks will be uploaded to the S3 service in parallel using kafka messaging.
