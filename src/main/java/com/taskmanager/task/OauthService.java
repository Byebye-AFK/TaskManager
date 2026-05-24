package com.taskmanager.task;


import com.taskmanager.task.model.Role;
import com.taskmanager.task.model.Users;
import com.taskmanager.task.repository.UserRepo;
import com.taskmanager.task.services.JwtService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class OauthService implements AuthenticationSuccessHandler {
    @Autowired
    UserRepo urepo;
    @Autowired
    JwtService jservice;

    private final String frontend="http://localhost:5173";

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {



        OAuth2User auth2User=(OAuth2User) authentication.getPrincipal();

        String email= auth2User.getAttribute("email");
        String name=auth2User.getName();

        if(urepo.findByemail(email)==null){
            Users newUser=new Users();
            newUser.setName(name);
            newUser.setEmail(email);
            newUser.setRole(Role.USER);
            urepo.save(newUser);
        }
        
        String token=jservice.generateToken(name);


        response.sendRedirect(frontend+"/oauth2/callback?token=" + token);




    }
}
