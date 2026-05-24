package com.taskmanager.task.repository;

import com.taskmanager.task.model.Task;
import com.taskmanager.task.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;

public interface Taskrepo extends JpaRepository<Task,Long> {
        @Query("SELECT p FROM Task p WHERE "
               + "p.status=:status")
        List<Task> findByStatus(TaskStatus status);

        @Query("SELECT t FROM Task t WHERE " + "t.status!=:taskStatus AND t.dueDate<:today "+"AND t.ownerId=:id")
        List<Task> filterOverdue(LocalDate today, TaskStatus taskStatus,Long id);

        @Query("SELECT t from Task t WHERE "+ "t.name LIKE CONCAT('%',:keyword,'%') "+"OR "+"t.description LIKE CONCAT('%',:keyword,'%')")
        List<Task> searchbody(String keyword);

        @Query("SELECT t from Task t WHERE "+"t.ownerId=:Id")
        List<Task> loadTasksByownerId(Long Id);

        @Query("SELECT t from Task t WHERE "+"t.ownerId=:id "+"AND "+"t.dueDate=:date")
        List<Task> filterBydueDate(LocalDate date,Long id);
}
