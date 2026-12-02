# Backend database configuration

Development and production use MySQL. Development defaults to
`localhost:3306/app` with username `root` and password `root`, and creates the
`app` database if it is missing. Environment variables override these local
defaults. Production requires explicit connection settings. For a MySQL container, use its published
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

Flyway applies versioned migrations from `src/main/resources/db/migration`.
Hibernate validates the resulting schema. Both MySQL and H2 use the same user
migration.

Register through `/register` using an email address and a password of 12–72
characters (at most 72 UTF-8 bytes). Emails are normalized to lowercase and
enforced unique by the database. Passwords are stored as BCrypt hashes.
Sign-in uses persisted accounts in every profile. The optional development admin is described below.

## Roles

Registered accounts and accounts created before the roles migration have the
`USER` role. The `role` column supports `USER` and `ADMIN`. Registration always
assigns `USER`. The authenticated `/api/me` response includes roles, and
`/api/admin/**` requires `ADMIN`.

The development profile creates a persisted admin with email
`admin@example.com` and password `change-me-local`. It has both `ADMIN` and
`USER`. Override its credentials with `APP_AUTH_DEV_EMAIL` and
`APP_AUTH_DEV_PASSWORD`. Seeding runs only when development is active and production is inactive.
The account is inserted once. Later starts ensure its ADMIN role while preserving
its existing password. Environment password changes affect newly created accounts.
A persisted account remains available to any profile using the same database.
Persisted accounts continue to work in development.

## Dashboard modules

Sign-in opens `/dashboard`. Notes supports listing and creating personal notes
through `GET /api/notes` and `POST /api/notes`. The server assigns ownership from
the authenticated session, including for the development admin. Titles are
required and limited to 120 characters; content is limited to 4000 characters.

Admins also see an Administration module with a count of registered database
accounts, supplied by `GET /api/admin/summary`. This count includes the persisted development admin. Spring Security restricts this endpoint to `ADMIN`.
