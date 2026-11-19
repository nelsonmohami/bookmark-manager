-- Fails if duplicate URLs already exist; remove duplicates before migrating.
CREATE UNIQUE INDEX "Bookmark_url_key" ON "Bookmark"("url");
