package com.taskmanager.task.controllers;

import com.taskmanager.task.model.Users;
import com.taskmanager.task.services.JwtService;

import com.taskmanager.task.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.security.NoSuchAlgorithmException;


@CrossOrigin(origins = "http://localhost:5173")
@RestController

public class UserController {

    @Autowired
    private JwtService jservice;
    @Autowired
    UserService userservice;



    @PostMapping("/user")
    public ResponseEntity<Users> addUser(@RequestBody Users user){

        Users temp=userservice.addUser(user);
        if(temp!=null){
            return new ResponseEntity<>(temp, HttpStatus.OK);
        }else{
            return new ResponseEntity<>(HttpStatus.NOT_IMPLEMENTED);
        }


    }

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody Users  user) throws NoSuchAlgorithmException {
        System.out.println(" ");
        System.out.println("Login function");
        System.out.println(" ");
        System.out.println(user.getName());

        return new ResponseEntity<>(userservice.verify(user),HttpStatus.OK);
    }


    @GetMapping("/api/user/getUserId")
    public ResponseEntity<Long> getId(@RequestParam String token){
        String name=jservice.extractUserName(token);
        Long id=userservice.getId(name);
        if(id!=null){
            return  new ResponseEntity<>(id,HttpStatus.OK);
        }
        return new ResponseEntity<>(HttpStatus.NOT_FOUND);
    }

    @GetMapping("/api/user/role/{id}")
    public ResponseEntity<Boolean> isAdmin(@PathVariable Long id){

        return  new ResponseEntity<>(userservice.checkAdmin(id),HttpStatus.OK);
    }


}
