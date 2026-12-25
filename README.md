# Client
This project will handle the video streaming, video uploading, authentication and authorization of the users.
1. Video upload (Will use upload_service Rest API to upload the video)
  1.1 Create form to upload video
  1.2 Call upload service Rest API to upload video
  1.3 Before upload, split the chunks of the video into smaller chunks and upload them all parallely
  1.4 Connect a S3 service to the backend service
  1.5 S3 service related upload will be done into 3 steps
    1.5.1 Call initiate multipart upload API to get the upload ID
    1.5.2 Call upload part API to upload each chunk of the video with the upload ID
    1.5.3 Call complete multipart upload API to complete the upload
2. Video watch (Will use watch_service Rest API to get the video stream URL)
  2.1 Get all the videos from the backend service
  2.2 List down the videos in the UI with their title and description
  2.3 On click of the video, call the backend service to get the video stream URL
  2.4 Play the video in the UI using the video stream URL
  2.5 We will need a video player library to play the video in the UI. We can use any of the following libraries:
    2.5.1 Video.js
    2.5.2 Plyr
    2.5.3 JW Player
3. Authentication and authorization (will use bff service Rest API to authenticate and authorize the user)
  3.1 Create login and signup forms in the UI
  3.2 Call the backend service to authenticate the user and get the JWT token
  3.3 Store the JWT token in local storage or cookies
  3.4 Use the JWT token to authorize the user for video upload and watch
