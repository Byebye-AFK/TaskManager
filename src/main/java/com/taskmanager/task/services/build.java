package com.taskmanager.task.services;

import com.taskmanager.task.model.Task;
import com.taskmanager.task.model.TaskStatus;
import com.taskmanager.task.repository.Taskrepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;

@Service
public class build {
    @Autowired
    private Taskrepo repo;
    public List<Task> getTasks(){
        return repo.findAll();

    }

    public Task getTaskById(Long Taskid){


        return repo.getById(Taskid);
    }

    public Task addTask(Task t){
       return repo.save(t);

    }

    public Task update(Task t){

        return repo.save(t);
    }

    public boolean delete(Long taskId) {
       repo.deleteById(taskId);
       if(repo.findById(taskId)==null){
           return true;
       }

    return false;}


    public List<Task> filterByStatus(TaskStatus stat){
        return repo.findByStatus(stat);
    }
    public List<Task> filterByOverdue(Long id){
        LocalDate today=LocalDate.now();
        return  repo.filterOverdue(today,TaskStatus.COMPLETED,id);
    }

    public List<Task> search(String keyword){
        return repo.searchbody(keyword);
    }

    public List<Task> loadTaskByOwners(Long id){
        return repo.loadTasksByownerId(id);
    }
    public List<Task> FilterDates(LocalDate date,Long id){

        return repo.filterBydueDate(date,id);

    }
}
