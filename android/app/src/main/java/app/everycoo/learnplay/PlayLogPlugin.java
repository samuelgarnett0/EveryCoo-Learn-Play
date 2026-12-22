package app.everycoo.learnplay;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONObject;

/** The web app writes play history here (see src/lib/playlog.js), and reads EveryCoo's children. */
@CapacitorPlugin(name = "PlayLog")
public class PlayLogPlugin extends Plugin {
    // EveryCoo's apps: the Play Store one first, then the personal build
    // Which EveryCoo to read the children from, first that answers. The OG (test) build reads EveryCoo's own
    // hand-installed build (app.eyebaby.tracker) first; the Play build reads EveryCoo from the Play Store first.
    private static final String[] EVERYCOO = "og".equals(BuildConfig.FLAVOR)
        ? new String[] { "app.eyebaby.tracker", "app.eyebaby.tracker.store" }
        : new String[] { "app.eyebaby.tracker.store", "app.eyebaby.tracker" };

    private SQLiteDatabase db() { return PlayLogDb.get(getContext()).getWritableDatabase(); }

    /** Which build this is: "og" (personal, everything unlocked) or "play". */
    @PluginMethod
    public void build(PluginCall call) {
        JSObject r = new JSObject();
        r.put("flavor", BuildConfig.FLAVOR);
        r.put("version", BuildConfig.VERSION_NAME);
        call.resolve(r);
    }

    @PluginMethod
    public void session(PluginCall call) {
        SQLiteDatabase db = db();
        db.beginTransaction();
        try {
            ContentValues v = new ContentValues();
            v.put("seq", PlayLogDb.nextSeq(db));
            v.put("session_id", call.getString("sessionId"));
            v.put("child_id", call.getString("childId"));
            v.put("child_name", call.getString("childName"));
            v.put("linked", Boolean.TRUE.equals(call.getBoolean("linked", false)) ? 1 : 0);
            v.put("game", call.getString("game"));
            v.put("game_label", call.getString("gameLabel"));
            long start = call.getLong("startedAt", 0L), end = call.getLong("endedAt", start);
            v.put("started_at", start);
            v.put("ended_at", end);
            v.put("duration_ms", Math.max(0, end - start));
            v.put("correct", call.getInt("correct", 0));
            v.put("wrong", call.getInt("wrong", 0));
            v.put("avg_answer_ms", call.getInt("avgAnswerMs", 0));
            v.put("kind", call.getString("kind", "game"));
            v.put("item_count", call.getInt("itemCount", 0));
            v.put("finished", Boolean.TRUE.equals(call.getBoolean("finished", false)) ? 1 : 0);
            if (db.update("sessions", v, "session_id = ?", new String[] { call.getString("sessionId") }) == 0) db.insert("sessions", null, v);
            db.setTransactionSuccessful();
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        } finally {
            db.endTransaction();
        }
    }

    @PluginMethod
    public void answer(PluginCall call) {
        try {
            ContentValues v = new ContentValues();
            v.put("session_id", call.getString("sessionId"));
            v.put("child_id", call.getString("childId"));
            v.put("game", call.getString("game"));
            v.put("at", call.getLong("at", System.currentTimeMillis()));
            v.put("item", call.getString("item"));
            v.put("correct", Boolean.TRUE.equals(call.getBoolean("correct", false)) ? 1 : 0);
            v.put("answer_ms", call.getInt("ms", 0));
            db().insert("answers", null, v);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    /** The children set up in this app, so EveryCoo can match them (docs/LINK.md, /children). */
    @PluginMethod
    public void setChildren(PluginCall call) {
        SQLiteDatabase db = db();
        db.beginTransaction();
        try {
            db.delete("children", null, null);
            JSArray list = call.getArray("children", new JSArray());
            for (int i = 0; i < list.length(); i++) {
                JSONObject c = list.getJSONObject(i);
                ContentValues v = new ContentValues();
                v.put("child_id", c.optString("id"));
                v.put("name", c.optString("name"));
                v.put("birth", c.optString("birth", null));
                v.put("colour", c.optString("colour", null));
                v.put("linked", c.optBoolean("linked", false) ? 1 : 0);
                db.insert("children", null, v);
            }
            db.setTransactionSuccessful();
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage());
        } finally {
            db.endTransaction();
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        SQLiteDatabase db = db();
        db.beginTransaction();
        try {
            db.delete("sessions", null, null);
            db.delete("answers", null, null);
            PlayLogDb.newDbId(db);
            db.setTransactionSuccessful();
            call.resolve();
        } finally {
            db.endTransaction();
        }
    }

    /** Coin rewards from EveryCoo not yet added to a child: [{ grant_id, child_id, amount, reason }]. */
    @PluginMethod
    public void coinGrants(PluginCall call) {
        JSArray out = new JSArray();
        try (Cursor c = db().query("coin_grants", new String[] { "grant_id", "child_id", "amount", "reason" }, "applied_at IS NULL", null, null, null, "_id ASC")) {
            while (c.moveToNext()) {
                JSObject o = new JSObject();
                o.put("grant_id", c.getString(0)); o.put("child_id", c.getString(1)); o.put("amount", c.getInt(2)); o.put("reason", c.getString(3));
                out.put(o);
            }
        }
        JSObject r = new JSObject(); r.put("grants", out); call.resolve(r);
    }

    /** Mark rewards as added, after the web app has added them to the children. */
    @PluginMethod
    public void coinsApplied(PluginCall call) {
        JSArray ids = call.getArray("ids", new JSArray());
        ContentValues v = new ContentValues(); v.put("applied_at", System.currentTimeMillis());
        try {
            for (int i = 0; i < ids.length(); i++) db().update("coin_grants", v, "grant_id = ? AND applied_at IS NULL", new String[] { ids.getString(i) });
        } catch (Exception ignored) { /* a bad id: skip it */ }
        call.resolve();
    }

    /** EveryCoo's children (id, name, birth, colour). found=false if EveryCoo isn't installed or can't share yet. */
    @PluginMethod
    public void children(PluginCall call) {
        for (String pkg : EVERYCOO) {
            Uri u = Uri.parse("content://" + pkg + ".family/children");
            try (Cursor c = getContext().getContentResolver().query(u, null, null, null, null)) {
                if (c == null) continue;
                JSONArray out = new JSONArray();
                while (c.moveToNext()) {
                    JSONObject o = new JSONObject();
                    o.put("id", str(c, "id"));
                    o.put("name", str(c, "name"));
                    o.put("birth", str(c, "birth"));
                    o.put("colour", str(c, "colour"));
                    out.put(o);
                }
                JSObject r = new JSObject();
                r.put("found", true);
                r.put("from", pkg);
                r.put("children", out);
                call.resolve(r);
                return;
            } catch (Exception ignored) {
                // not installed, an older EveryCoo, or not signed with our key: try the next one
            }
        }
        JSObject r = new JSObject();
        r.put("found", false);
        call.resolve(r);
    }

    /** EveryCoo's chore badges for every child, earned or not (docs/LINK.md, /badges). found=false if none can be read. */
    @PluginMethod
    public void badges(PluginCall call) {
        for (String pkg : EVERYCOO) {
            Uri u = Uri.parse("content://" + pkg + ".family/badges");
            try (Cursor c = getContext().getContentResolver().query(u, null, null, null, null)) {
                if (c == null) continue;
                JSONArray out = new JSONArray();
                while (c.moveToNext() && out.length() < 2000) {
                    JSONObject o = new JSONObject();
                    for (String k : new String[] { "child_id", "badge_id", "group", "title", "emoji", "desc", "tier", "shape", "earned" }) o.put(k, str(c, k));
                    o.put("progress", num(c, "progress"));
                    o.put("have", num(c, "have"));
                    o.put("need", num(c, "need"));
                    out.put(o);
                }
                JSObject r = new JSObject();
                r.put("found", true);
                r.put("badges", out);
                call.resolve(r);
                return;
            } catch (Exception ignored) {
                // not installed, an older EveryCoo without badges, or not signed with our key
            }
        }
        JSObject r = new JSObject();
        r.put("found", false);
        call.resolve(r);
    }

    private static double num(Cursor c, String col) {
        int i = c.getColumnIndex(col);
        return i < 0 || c.isNull(i) ? 0 : c.getDouble(i);
    }

    private static String str(Cursor c, String col) {
        int i = c.getColumnIndex(col);
        return i < 0 || c.isNull(i) ? null : c.getString(i);
    }
}
