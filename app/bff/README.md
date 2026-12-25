#  Backend for Frontend (BFF) - Video Watching Functionality
This project will work as a Backend for Frontend (BFF) service, providing a unified API for the client to interact with the video streaming and watching functionalities. It will handle requests from the client and communicate with the watch_service to fetch video data and stream URLs.
This is a node js project which will expose Rest APIs for the client to watch the video.

1. All the different services are connected with the BFF service. The BFF service will act as a gateway for the client to interact with the different services.
2. The BFF service will handle the authentication and authorization of the users. It will validate the JWT token sent by the client and authorize the user for video watching functionality.
3. The BFF service will expose the following Rest APIs for the client to watch the video:
  3.1 Get all the uploaded videos data Rest API
    3.1.1 This API will fetch all the uploaded videos metadata from the watch_service and return it to the client.
    3.1.2 The metadata will contain the following information:
  3.2 Get specific video stream URL Rest API
    3.2.1 This API will take the video ID as input and fetch the corresponding video stream URL from the watch_service.
    3.2.2 The video stream URL will be used by the client to play the video in the UI.
  3.3 The BFF service will also handle any errors or exceptions that may occur while communicating with the watch_service and return appropriate error responses to the client.
  3.4 The BFF service will also handle caching of the video metadata and stream URLs to improve performance and reduce the load on the watch_service. To do this we will use Redis as a caching layer. The BFF service will check the cache first before making a request to the watch_service. If the data is found in the cache, it will return it to the client. If not, it will fetch the data from the watch_service, store it in the cache, and then return it to the client.
