package com.taskmanager.task.services;

import com.taskmanager.task.model.UserPrincipal;
import com.taskmanager.task.model.Users;
import com.taskmanager.task.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.Arrays;

@Service
public class MyUserDetailsService implements UserDetailsService {

    @Autowired
     UserRepo userRepo;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        System.out.println("==================================================");
        System.out.println("loadUserByUsername CALLED for username = [" + username + "]");
        System.out.println("==================================================");

        // Fetch user
        Users user;
        user = userRepo.findByname(username);
        if(user==null){
            throw new UsernameNotFoundException("USer not found");
        }


        String dbPassword = user.getPassword();
        if(dbPassword==null){
            dbPassword="No password,Login through google";
        }

        System.out.println("User found in DB          : " + user.getName());
        System.out.println("Password from DB raw      : [" + dbPassword + "]");
        System.out.println("Password length           : " + dbPassword.length());
        System.out.println("Password as bytes         : " + Arrays.toString(dbPassword.getBytes()));
        System.out.println("==================================================\n");

        return new UserPrincipal(user);

    }


}
