package com.taskmanager.task.controllers;

import com.taskmanager.task.model.Task;
import com.taskmanager.task.services.build;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("api")

public class TaskControllers {
    build Build;
    @Autowired
    private void setBuild(build Build){
        this.Build=Build;
    }

    @GetMapping("/csrf")
    public CsrfToken getToken(HttpServletRequest request){
        return   (CsrfToken) request.getAttribute("_csrf");
    }

    @GetMapping("/")
    public ResponseEntity<?> gettasks(){

        if( Build.getTasks()!=null )
            return new ResponseEntity<>(Build.getTasks(),HttpStatus.OK);
        else
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);

    }
    @GetMapping("/products/{taskid}")
    public ResponseEntity<Task> getTaskbyid(@PathVariable Long taskid){

        return  new ResponseEntity<>(Build.getTaskById(taskid), HttpStatus.OK);
    }

    @PostMapping("/products")
    public ResponseEntity<?> addTask(@RequestBody Task taas){
        System.out.println("Calling Create tasks");
        Task created=Build.addTask(taas);
        if(Build.getTaskById(taas.getId())!=null){
                return new ResponseEntity<>(created,HttpStatus.OK);
        }else{
            return  new ResponseEntity<>(HttpStatus.NOT_IMPLEMENTED);
        }

    }

    @PutMapping("/products")
    public ResponseEntity<?> updateTask(@RequestBody Task t){
        if(Build.getTaskById(t.getId())!=null){
            Task updated=Build.update(t);
            return new ResponseEntity<>(updated,HttpStatus.OK);
        }else{
            Task created=Build.addTask(t);
            return new ResponseEntity<>(created,HttpStatus.CREATED);
        }


    }

    @DeleteMapping("/products/{Taskid}")
    public ResponseEntity<String> deleteTask(@PathVariable Long Taskid){
        boolean res=Build.delete(Taskid);
        if(res){

            return new ResponseEntity<>(HttpStatus.OK);
        }





    return new ResponseEntity<String>(HttpStatus.NO_CONTENT);}

    @GetMapping("/overdue")
    public ResponseEntity<List<Task>> filterByOverdue(@RequestParam Long id){
        System.out.println(" ");
        System.out.println("Called Overdue");
        System.out.println(" ");
        List<Task> tasks=Build.filterByOverdue(id);
        if(tasks!=null){
            return new ResponseEntity<>(tasks,HttpStatus.OK);

        }else{

            return new ResponseEntity<>(HttpStatus.NOT_IMPLEMENTED);
        }

    }

    @GetMapping("/search")
    public ResponseEntity<List<Task>> search(@RequestParam String q){
        System.out.println(" ");
        System.out.println("Called searched function");
        System.out.println(" ");
        List<Task> searched=Build.search(q);
        if(searched!=null){
            return  new ResponseEntity<>(searched,HttpStatus.OK);
        }else{
            return  new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }

    }

    @GetMapping("/tasks/{id}")
    public ResponseEntity<List<Task>> loadTasksById(@PathVariable Long id){

        List<Task> tasks=Build.loadTaskByOwners(id);
        if(tasks!=null){
            return new ResponseEntity<>(tasks,HttpStatus.OK);
        }

        return  new ResponseEntity<>(HttpStatus.NOT_IMPLEMENTED);

    }

    @GetMapping("/tasks")
    public ResponseEntity<List<Task>> FilterbyDate(@RequestParam LocalDate date, @RequestParam Long userId){
        System.out.println("Called FilterBydate ");

        List<Task> filtered=Build.FilterDates(date,userId);
        System.out.println(filtered);
        if(filtered!=null){
            return new ResponseEntity<>(filtered,HttpStatus.OK);
        }

        return new ResponseEntity<>(HttpStatus.NOT_IMPLEMENTED);

    }
    
}
