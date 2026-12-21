package app.everycoo.learnplay;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.UriMatcher;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;

/**
 * Read-only play history for EveryCoo on the same device. Protected by the signature permission
 * app.everycoo.permission.FAMILY_DATA (AndroidManifest.xml): only apps signed with our key can read it.
 * Contract: docs/LINK.md.
 */
public class PlayLogProvider extends ContentProvider {
    private static final int SESSIONS = 1, ANSWERS = 2, CHILDREN = 3, META = 4;
    private static final int MAX_LIMIT = 500;
    private UriMatcher matcher;

    @Override
    public boolean onCreate() {
        String auth = getContext().getPackageName() + ".play";
        matcher = new UriMatcher(UriMatcher.NO_MATCH);
        matcher.addURI(auth, "sessions", SESSIONS);
        matcher.addURI(auth, "answers", ANSWERS);
        matcher.addURI(auth, "children", CHILDREN);
        matcher.addURI(auth, "meta", META);
        return true;
    }

    private static long num(Uri u, String k, long d) {
        try { String v = u.getQueryParameter(k); return v == null ? d : Long.parseLong(v); } catch (NumberFormatException e) { return d; }
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        SQLiteDatabase db = PlayLogDb.get(getContext()).getReadableDatabase();
        long limit = Math.max(1, Math.min(MAX_LIMIT, num(uri, "limit", 200)));
        String lim = String.valueOf(limit);
        // selection and sort from the caller are ignored on purpose: paging is by the query parameters only
        switch (matcher.match(uri)) {
            case SESSIONS:
                return db.query("sessions", new String[] { "_id", "seq", "session_id", "child_id", "child_name", "linked", "game", "game_label",
                    "started_at", "ended_at", "duration_ms", "correct", "wrong", "avg_answer_ms", "kind", "item_count", "finished" },
                    "seq > ?", new String[] { String.valueOf(num(uri, "since", 0)) }, null, null, "seq ASC", lim);
            case ANSWERS:
                return db.query("answers", new String[] { "_id", "session_id", "child_id", "game", "at", "item", "correct", "answer_ms" },
                    "_id > ?", new String[] { String.valueOf(num(uri, "after", 0)) }, null, null, "_id ASC", lim);
            case CHILDREN:
                return db.query("children", new String[] { "child_id", "name", "birth", "colour", "linked" }, null, null, null, null, "_id ASC");
            case META:
                return db.rawQuery("SELECT (SELECT v FROM meta WHERE k='db_id') AS db_id, " + PlayLogDb.VERSION + " AS schema_version,"
                    + " (SELECT v FROM meta WHERE k='seq') AS seq, (SELECT IFNULL(MAX(_id),0) FROM answers) AS last_answer_id", null);
            default:
                return null;
        }
    }

    @Override public String getType(Uri uri) { return null; }
    @Override public Uri insert(Uri uri, ContentValues values) { throw new UnsupportedOperationException("read only"); }
    @Override public int delete(Uri uri, String s, String[] a) { throw new UnsupportedOperationException("read only"); }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException("read only"); }
}
