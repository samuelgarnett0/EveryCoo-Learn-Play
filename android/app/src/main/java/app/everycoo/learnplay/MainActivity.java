package app.everycoo.learnplay;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ScreenPlugin.class);
        registerPlugin(PlayLogPlugin.class);
        FlavorSetup.register(this);   // OG: the GitHub self-updater · Play: nothing extra
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
