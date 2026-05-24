FROM amazoncorretto:21-alpine-jdk
ADD target/TaskManager.jar TaskManager.jar
ENTRYPOINT ["java","-jar","TaskManager.jar"]