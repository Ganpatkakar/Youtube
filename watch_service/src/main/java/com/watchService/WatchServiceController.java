package com.watchService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class WatchServiceController {
  
  @GetMapping("/watch")
  String helloGetMapping() {
    return "Hello from watch service!";
  }
}
