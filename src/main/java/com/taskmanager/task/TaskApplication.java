package com.taskmanager.task;

import com.taskmanager.task.model.Task;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class TaskApplication {


    public static void main(String[] args) {


        ApplicationContext context=SpringApplication.run(TaskApplication.class, args);
        Task obj=context.getBean(Task.class);


    }


}
