package com.taskmanager.task.services;

import com.taskmanager.task.model.Role;
import com.taskmanager.task.model.Users;
import com.taskmanager.task.repository.UserRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;



import java.security.NoSuchAlgorithmException;

@Service
public class UserService {
    @Autowired
    private JwtService jservice;
    @Autowired
    private UserRepo userRepo;

    @Autowired
    private AuthenticationManager authenticate;

    final private BCryptPasswordEncoder encoder=new BCryptPasswordEncoder(12);


    public Users addUser(Users user){

        user.setPassword(encoder.encode(user.getPassword()));
        userRepo.save(user);
        return  user;
    }

    public String verify(Users user) throws NoSuchAlgorithmException {
        Authentication auth=authenticate.authenticate(new UsernamePasswordAuthenticationToken(user.getName(),user.getPassword()));
        if(auth.isAuthenticated())
            return jservice.generateToken(user.getName());

        return "Fail";

    }


    public Long getId(String userName) {

        return userRepo.getUserId(userName);
    }

    public Boolean checkAdmin(Long id) {
        Users user=userRepo.findByid(id);
        if(user.getRole()==Role.ADMIN){
            return true;
        }
        return false;
    }
}

