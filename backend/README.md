# Backend database configuration

Development and production use MySQL. For a MySQL container, use its published
host port in the JDBC URL. Create the database and supply the connection settings
in the environment of the Spring Boot process:

```sh
export DB_URL='jdbc:mysql://localhost:3306/app'
export DB_USERNAME='app'
export DB_PASSWORD='your-database-password'
```

Start development from the repository root:

```sh
mvn -f backend/pom.xml spring-boot:run -Dspring-boot.run.profiles=development
```

Run `./run.sh` to build and start the combined app with the production profile.

## Optional H2 database

Activate `h2` after `development` to override the MySQL connection:

```sh
mvn -f backend/pom.xml spring-boot:run -Dspring-boot.run.profiles=development,h2
```

For the combined app, use `./run.sh --spring.profiles.active=development,h2`.
This uses a file-backed database at `./data/app`, relative to the process working
directory. The data survives restarts and is ignored by Git. MySQL environment
variables are optional with this profile combination.

For an isolated in-memory database, override the URL with
`SPRING_DATASOURCE_URL=jdbc:h2:mem:app;DB_CLOSE_DELAY=-1` while using
`development,h2`. This is useful for disposable runs or future integration tests.
Maven packaging does not start the application or require a running database.

Spring Data JPA is installed. Hibernate validates the schema on startup.
Phase 2 will add the user schema migrations and persistent account repository.
The existing development sign-in user is currently held in memory.
