package com.taskmanager.task.repository;

import com.taskmanager.task.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UserRepo extends JpaRepository<Users,Long> {

    Users findByid(Long id);

    Users findByname(String name);

    @Query("SELECT u.id from Users u WHERE u.name=:userName")
    Long getUserId(String userName);

    Users findByemail(String email);
}
