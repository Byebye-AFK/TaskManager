package com.taskmanager.task;

import com.taskmanager.task.services.MyUserDetailsService;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.web.filter.CorsFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.NoOpPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;


@Configuration
@EnableWebSecurity
public class ConfigSecurity {
    @Autowired
    private JwtFilter jwtFilter;

    @Autowired
    private MyUserDetailsService uds;
    @Autowired
    OauthService oauthhandler;

    @Bean
    public SecurityFilterChain security(HttpSecurity sec){  //Cutomizing the security Filter Chain

        sec.csrf(customizer->customizer.disable());

        sec.authorizeHttpRequests(request ->request
                .requestMatchers("/user","/login","/oauth2/**").permitAll()   //Doesnt authenticate when adding users

                .anyRequest().authenticated() );
        sec.cors(cors->cors.configurationSource(corsFilter()));
        sec.oauth2Login(oauth->oauth.successHandler(oauthhandler));
        sec.sessionManagement(session->session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
        sec.authenticationProvider(auth());
        sec.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return sec.build();
    }


    @Bean
    @Order(Ordered.HIGHEST_PRECEDENCE)
    public CorsConfigurationSource corsFilter(){
        CorsConfiguration config=new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173"));
                config.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
                config.setAllowCredentials(false);
                config.setAllowedHeaders(List.of("*"));
                config.setExposedHeaders(List.of("Authorization"));


        UrlBasedCorsConfigurationSource url=new UrlBasedCorsConfigurationSource();
        url.registerCorsConfiguration("/**",config);
        return url;


    }


    @Bean
    public AuthenticationProvider auth(){  //customizing our authentication method
        DaoAuthenticationProvider db=new DaoAuthenticationProvider(uds);
        db.setPasswordEncoder(new BCryptPasswordEncoder(12)); //uses Bcrypt to enocode the password entered by the client


        return db;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config){

        return config.getAuthenticationManager();
    }
}
