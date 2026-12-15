package com.hackenia.dicegame;

import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* v537 — Les robots de Google Play (rapport de pré-lancement, Firebase Test Lab) ouvrent l'application après chaque envoi.
   Ils sont reconnaissables au réglage système « firebase.test.lab » = "true". Le jeu désactive alors tout le service en ligne
   (aucun compte anonyme créé), pour que ces robots n'apparaissent ni dans la liste des joueurs ni dans les statistiques. */
@CapacitorPlugin(name = "HackeniaDevice")
public class DevicePlugin extends Plugin {
    @PluginMethod
    public void info(PluginCall call) {
        boolean testLab = false;
        try {
            testLab = "true".equals(Settings.System.getString(getContext().getContentResolver(), "firebase.test.lab"));
        } catch (Exception ignored) {
        }
        JSObject r = new JSObject();
        r.put("testLab", testLab);
        call.resolve(r);
    }
}
