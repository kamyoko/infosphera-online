-- Only for existing databases created before demo access.
ALTER TABLE requests ADD COLUMN demo TEXT;
