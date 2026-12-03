ALTER TABLE "User" ADD COLUMN "lastAdminTotpStep" BIGINT NOT NULL DEFAULT -1;
-- Google is used for identity only; do not retain bearer credentials.
UPDATE "Account" SET "access_token" = NULL, "refresh_token" = NULL, "id_token" = NULL WHERE "provider" = 'google';
