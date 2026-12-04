# Repo-root build (safe default if Render context is the whole repo)
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

COPY backend/mvnw .
COPY backend/.mvn .mvn
COPY backend/pom.xml .
COPY backend/src ./src

RUN chmod +x mvnw \
  && ./mvnw -DskipTests package \
  && jar="$(ls target/*.jar | grep -v '\.original$' | head -1)" \
  && cp "$jar" /app/app.jar

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring
COPY --from=build /app/app.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
