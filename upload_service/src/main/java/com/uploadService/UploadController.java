package com.uploadService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class UploadController {

  @GetMapping("/upload")
  String helloGetMapping() {
    return "Hello from upload service!";
  }

}