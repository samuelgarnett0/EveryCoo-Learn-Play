package app.everycoo.learnplay;

import com.getcapacitor.BridgeActivity;

/** The personal OG build has the GitHub self-updater. */
final class FlavorSetup {
    private FlavorSetup() {}
    static void register(BridgeActivity a) { a.registerPlugin(UpdaterPlugin.class); }
}
