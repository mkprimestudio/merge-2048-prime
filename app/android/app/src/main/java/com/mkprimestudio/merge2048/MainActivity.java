package com.mkprimestudio.merge2048;

import android.os.Bundle;
import android.webkit.WebView;

import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Keep the WebView light: Android dark mode / force-dark must never repaint the game.
        try {
            WebView wv = getBridge().getWebView();
            if (wv != null && WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
                WebSettingsCompat.setAlgorithmicDarkeningAllowed(wv.getSettings(), false);
            }
        } catch (Throwable ignored) {
        }
    }

    /** Hardware back: let the web app go up one screen, and only close when it says it is at the home screen. */
    @Override
    public void onBackPressed() {
        WebView wv = null;
        try {
            if (getBridge() != null) wv = getBridge().getWebView();
        } catch (Throwable ignored) {
        }
        if (wv == null) {
            exitApp();
            return;
        }
        wv.evaluateJavascript(
                "(function(){try{return window.__androidBack?window.__androidBack():'0'}catch(e){return '0'}})()",
                value -> {
                    if (value == null || !value.contains("1")) exitApp();
                });
    }

    private void exitApp() {
        super.onBackPressed();
    }
}
