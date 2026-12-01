# Angular frontend

Use a Node.js version [supported by Angular 22](https://angular.dev/reference/versions) and npm.

From this directory, run `npm ci` to install dependencies, then `npm start`
to serve the frontend at http://localhost:4200. Run `npm test -- --watch=false`
for a single test run.

## Package with Spring Boot

From the repository root, with Java 25 and Maven installed:

```sh
mvn -f backend/pom.xml -Pfrontend clean package
java -jar backend/target/app-0.0.1-SNAPSHOT.jar
```

The `frontend` profile installs the locked npm dependencies and packages
Angular's production assets in the Spring Boot JAR. Open http://localhost:8080
to load the app from Spring Boot.
