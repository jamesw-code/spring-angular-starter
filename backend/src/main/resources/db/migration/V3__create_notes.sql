CREATE TABLE notes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    owner_email VARCHAR(254) NOT NULL,
    title VARCHAR(120) NOT NULL,
    content VARCHAR(4000) NOT NULL
);
CREATE INDEX ix_notes_owner ON notes (owner_email);
