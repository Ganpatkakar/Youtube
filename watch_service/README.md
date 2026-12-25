#  Watch Service
This project will handle the video watching functionality, providing users with the ability to stream and view uploaded videos.
This is Java Spring Boot project which will expose Rest APIs for the client to watch the video.
1. Get all the uploaded videos data Rest API
  1.1 This API will fetch all the uploaded videos metadata from the database and return it to the client.
  1.2 The metadata will contain the following information:
    1.2.1 Video title
    1.2.2 Video description
    1.2.3 Video URL (S3 URL)
    1.2.4 Video upload date
    1.2.5 Video upload user ID
2. Get specific video stream URL Rest API
  2.1 This API will take the video ID as input and fetch the corresponding video stream URL from the database.
  2.2 The video stream URL will be used by the client to play the video in the UI.
  
