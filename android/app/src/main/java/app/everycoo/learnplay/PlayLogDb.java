package app.everycoo.learnplay;

import android.content.ContentValues;
import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import java.util.UUID;

/**
 * Play history on this device: sessions, answers and the children they belong to. Read by EveryCoo through
 * PlayLogProvider (signature permission only). The contract is in docs/LINK.md – change both together.
 */
public class PlayLogDb extends SQLiteOpenHelper {
    public static final int VERSION = 3;
    private static PlayLogDb instance;

    public static synchronized PlayLogDb get(Context c) {
        if (instance == null) instance = new PlayLogDb(c.getApplicationContext());
        return instance;
    }

    private PlayLogDb(Context c) { super(c, "playlog.db", null, VERSION); }

    @Override
    public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE meta (k TEXT PRIMARY KEY, v TEXT)");
        db.execSQL("CREATE TABLE sessions (_id INTEGER PRIMARY KEY AUTOINCREMENT, seq INTEGER NOT NULL, session_id TEXT UNIQUE NOT NULL,"
            + " child_id TEXT, child_name TEXT, linked INTEGER, game TEXT, game_label TEXT, started_at INTEGER, ended_at INTEGER,"
            + " duration_ms INTEGER, correct INTEGER, wrong INTEGER, avg_answer_ms INTEGER,"
            + " kind TEXT NOT NULL DEFAULT 'game', item_count INTEGER NOT NULL DEFAULT 0, finished INTEGER NOT NULL DEFAULT 0)");
        db.execSQL("CREATE INDEX sessions_seq ON sessions(seq)");
        db.execSQL("CREATE TABLE answers (_id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT, child_id TEXT, game TEXT, at INTEGER,"
            + " item TEXT, correct INTEGER, answer_ms INTEGER)");
        db.execSQL("CREATE TABLE children (_id INTEGER PRIMARY KEY AUTOINCREMENT, child_id TEXT UNIQUE, name TEXT, birth TEXT, colour TEXT, linked INTEGER)");
        coinTable(db);
        newDbId(db);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldV, int newV) {
        // columns are only ever added (docs/LINK.md)
        if (oldV < 2) {
            db.execSQL("ALTER TABLE sessions ADD COLUMN kind TEXT NOT NULL DEFAULT 'game'");
            db.execSQL("ALTER TABLE sessions ADD COLUMN item_count INTEGER NOT NULL DEFAULT 0");
            db.execSQL("ALTER TABLE sessions ADD COLUMN finished INTEGER NOT NULL DEFAULT 0");
        }
        if (oldV < 3) coinTable(db);
    }

    /** Coins sent by EveryCoo (chore rewards). grant_id makes sending the same reward twice harmless. */
    static void coinTable(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE coin_grants (_id INTEGER PRIMARY KEY AUTOINCREMENT, grant_id TEXT UNIQUE NOT NULL, child_id TEXT NOT NULL,"
            + " amount INTEGER NOT NULL, reason TEXT, at INTEGER, applied_at INTEGER)");
    }

    /** A fresh id whenever history is wiped, so EveryCoo knows to start reading again from the beginning. */
    static void newDbId(SQLiteDatabase db) {
        ContentValues v = new ContentValues();
        v.put("k", "db_id"); v.put("v", UUID.randomUUID().toString());
        db.insertWithOnConflict("meta", null, v, SQLiteDatabase.CONFLICT_REPLACE);
        v.clear(); v.put("k", "seq"); v.put("v", "0");
        db.insertWithOnConflict("meta", null, v, SQLiteDatabase.CONFLICT_REPLACE);
    }

    /** The next change number: every new or updated session row gets a higher one. */
    static long nextSeq(SQLiteDatabase db) {
        long s = 0;
        try (android.database.Cursor c = db.rawQuery("SELECT v FROM meta WHERE k='seq'", null)) { if (c.moveToFirst()) s = Long.parseLong(c.getString(0)); }
        s++;
        db.execSQL("UPDATE meta SET v=? WHERE k='seq'", new Object[] { String.valueOf(s) });
        return s;
    }
}
