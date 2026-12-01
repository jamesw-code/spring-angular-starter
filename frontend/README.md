# Angular frontend

Use a Node.js version [supported by Angular 22](https://angular.dev/reference/versions)
and npm. Spring Boot requires Java 25 and Maven.

## Development

From the repository root, start Spring Boot with the development profile:

```sh
mvn -f backend/pom.xml spring-boot:run -Dspring-boot.run.profiles=development
```

In a second terminal, start Angular:

```sh
cd frontend
npm ci
npm start
```

Open http://localhost:4200. Angular uses `src/environments/environment.development.ts`
and proxies `/api/**` to Spring Boot on port 8080. Run `npm test -- --watch=false`
from `frontend/` for a single test run.

## Production

From the repository root:

```sh
./run.sh
```

This builds Angular with `src/environments/environment.ts` and packages it in the
Spring Boot JAR. Spring Boot defaults to its production profile and serves the
page and API together at http://localhost:8080. Set `SERVER_PORT` to change the
production port.
