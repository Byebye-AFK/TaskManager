package com.taskmanager.task;

import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest

class TaskApplicationTests {

    @Test
    void contextLoads() {
    }
    public String hello(){
        return "Hello";
    }
}