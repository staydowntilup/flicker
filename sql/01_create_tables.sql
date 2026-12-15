-- 01_create_tables.sql
-- Project: Media Guide (movies, shows, and books)
-- What it does: makes the "guide" schema and all the tables.
-- Database: media_guide (make it first with CREATE DATABASE media_guide;)
-- How to run: psql -U postgres -d media_guide -f 01_create_tables.sql
-- Safe to run again. It deletes the schema and starts over.

DROP SCHEMA IF EXISTS guide CASCADE;
CREATE SCHEMA guide;

-- Tables with no foreign keys go first

CREATE TABLE guide.member (
    member_id     INTEGER      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(30)  NOT NULL UNIQUE,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT         NOT NULL,            -- hashed, not the real password
    join_date     DATE         NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT member_email_format CHECK (email LIKE '_%@_%')   -- must have an @
);

CREATE TABLE guide.series (
    series_id   INTEGER      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    series_name VARCHAR(150) NOT NULL,              -- not unique, names can repeat
    description TEXT                                -- optional
);

CREATE TABLE guide.genre (
    genre_id   INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    genre_name VARCHAR(50) NOT NULL UNIQUE
);

-- Tables that use the ones above

CREATE TABLE guide.media (
    media_id     INTEGER      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    series_id    INTEGER      REFERENCES guide.series (series_id) ON DELETE SET NULL,  -- NULL = not in a series
    title        VARCHAR(200) NOT NULL,             -- not unique, remakes share titles
    media_type   VARCHAR(10)  NOT NULL,
    release_date DATE,                              -- can be unknown
    synopsis     TEXT,
    CONSTRAINT media_type_valid CHECK (media_type IN ('movie', 'show', 'book'))
);

CREATE TABLE guide.watch_order (
    order_id    INTEGER      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    series_id   INTEGER      NOT NULL REFERENCES guide.series (series_id) ON DELETE CASCADE,  -- every order needs a series
    order_name  VARCHAR(100) NOT NULL,
    description TEXT,
    CONSTRAINT watch_order_name_uq UNIQUE (series_id, order_name)   -- no repeat order names in a series
);

CREATE TABLE guide.review (
    review_id   INTEGER  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    member_id   INTEGER  NOT NULL REFERENCES guide.member (member_id) ON DELETE CASCADE,
    media_id    INTEGER  NOT NULL REFERENCES guide.media (media_id)   ON DELETE CASCADE,
    rating      SMALLINT NOT NULL,
    review_text TEXT,                               -- optional, a rating alone is ok
    review_date DATE     NOT NULL DEFAULT CURRENT_DATE,
    CONSTRAINT review_member_media_uq UNIQUE (member_id, media_id),  -- one review per member per title
    CONSTRAINT review_rating_range CHECK (rating BETWEEN 1 AND 10)  -- rating is 1 to 10
);

-- Junction table: media and genre
CREATE TABLE guide.media_genre (
    media_id INTEGER NOT NULL REFERENCES guide.media (media_id) ON DELETE CASCADE,
    genre_id INTEGER NOT NULL REFERENCES guide.genre (genre_id) ON DELETE CASCADE,
    PRIMARY KEY (media_id, genre_id)
);

-- Junction table: watch orders and media
CREATE TABLE guide.order_entry (
    order_id  INTEGER NOT NULL REFERENCES guide.watch_order (order_id) ON DELETE CASCADE,
    media_id  INTEGER NOT NULL REFERENCES guide.media (media_id)       ON DELETE CASCADE,
    position  INTEGER NOT NULL,                     -- spot in the order: 1, 2, 3
    skip_flag BOOLEAN NOT NULL DEFAULT FALSE,       -- not skipped unless marked
    skip_note TEXT,                                 -- why to skip it
    PRIMARY KEY (order_id, media_id),
    -- two titles can't have the same spot (deferred so spots can be swapped)
    CONSTRAINT order_entry_position_uq UNIQUE (order_id, position)
        DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT order_entry_position_positive CHECK (position > 0),
    -- only add a skip note if skip_flag is true
    CONSTRAINT order_entry_note_needs_flag CHECK (skip_note IS NULL OR skip_flag)
);

-- Extras (not tables)

-- Trigger: a watch order can only use titles from its own series
CREATE FUNCTION guide.check_order_entry_series() RETURNS trigger AS $$
DECLARE
    order_series INTEGER;
    media_series INTEGER;
BEGIN
    SELECT series_id INTO order_series FROM guide.watch_order WHERE order_id = NEW.order_id;
    SELECT series_id INTO media_series FROM guide.media       WHERE media_id = NEW.media_id;
    IF media_series IS DISTINCT FROM order_series THEN
        RAISE EXCEPTION 'media % is not in the series of watch order %',
            NEW.media_id, NEW.order_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER order_entry_series_check
    BEFORE INSERT OR UPDATE ON guide.order_entry
    FOR EACH ROW EXECUTE FUNCTION guide.check_order_entry_series();

-- View: figures out average ratings so we don't have to store them
CREATE VIEW guide.media_rating_summary AS
SELECT m.media_id,
       m.title,
       m.media_type,
       m.series_id,
       COUNT(r.review_id)      AS review_count,
       ROUND(AVG(r.rating), 2) AS avg_rating
FROM guide.media m
LEFT JOIN guide.review r ON r.media_id = m.media_id
GROUP BY m.media_id;

-- Indexes to make searching faster
CREATE INDEX media_series_idx   ON guide.media (series_id);
CREATE INDEX media_title_idx    ON guide.media (title);
CREATE INDEX media_release_idx  ON guide.media (release_date);
CREATE INDEX media_genre_g_idx  ON guide.media_genre (genre_id);
CREATE INDEX review_media_idx   ON guide.review (media_id);
CREATE INDEX review_date_idx    ON guide.review (review_date);
