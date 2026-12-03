package app.forecash;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Shows the website's files, which travel inside the app. Nothing is loaded from the internet. */
public class MainActivity extends Activity {
  private static final String HOST = "forecash.app.local", HOME = "https://" + HOST + "/#/app/today";
  private static final Map<String, String> TYPES = new HashMap<>();
  static {
    String[] t = { "html", "text/html", "js", "text/javascript", "css", "text/css", "svg", "image/svg+xml", "webp", "image/webp", "png", "image/png", "woff2", "font/woff2", "mp3", "audio/mpeg", "webmanifest", "application/manifest+json" };
    for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]);
  }
  private WebView web;
  private TextToSpeech tts;
  private boolean canTalk;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    web = new WebView(this);
    web.setBackgroundColor(Color.rgb(2, 7, 5));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true); // remembers the language and the light or dark look
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setUserAgentString(s.getUserAgentString() + " ForecashApp/1");
    if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return HOST.equals(r.getUrl().getHost()) ? file(r.getUrl().getPath()) : null; }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* nothing on this phone opens it */ }
        return true;
      }
    });
    web.addJavascriptInterface(new Phone(), "ForecashPhone");
    tts = new TextToSpeech(this, (ok) -> canTalk = ok == TextToSpeech.SUCCESS);
    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
      @Override public void onStart(String id) { }
      @Override public void onDone(String id) { said(id); }
      @Override public void onError(String id) { said(id); }
      @Override public void onStop(String id, boolean cut) { said(id); }
    });
    if (saved == null || web.restoreState(saved) == null) web.loadUrl(HOME);
  }

  private WebResourceResponse file(String path) {
    String p = path == null || path.equals("/") ? "index.html" : path.substring(1);
    Map<String, String> h = new HashMap<>();
    h.put("Cache-Control", "no-cache");
    h.put("Access-Control-Allow-Origin", "https://" + HOST);
    String type = TYPES.get(p.substring(p.lastIndexOf('.') + 1));
    boolean text = type != null && (type.startsWith("text/") || type.endsWith("xml") || type.endsWith("json"));
    try {
      return new WebResourceResponse(type == null ? "application/octet-stream" : type, text ? "utf-8" : null, 200, "OK", h, getAssets().open("www/" + p));
    } catch (IOException e) {
      return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
  }

  private void said(String id) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript("window.__said&&window.__said('" + id + "')", null); }); }

  /** The two things a web page cannot do inside an app: talk with the phone's own voice, and print. */
  private class Phone {
    @JavascriptInterface public boolean say(String text, String id) {
      if (!canTalk) return false;
      tts.setLanguage(new Locale("en", "IN"));
      tts.setSpeechRate(0.92f);
      return tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, id.replaceAll("[^0-9]", "")) == TextToSpeech.SUCCESS;
    }
    @JavascriptInterface public void hush() { tts.stop(); }
    @JavascriptInterface public void print() {
      runOnUiThread(() -> ((PrintManager) getSystemService(PRINT_SERVICE)).print("Forecash", web.createPrintDocumentAdapter("Forecash"), new PrintAttributes.Builder().build()));
    }
  }

  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
  @Override protected void onPause() { super.onPause(); tts.stop(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { tts.shutdown(); web.destroy(); web = null; super.onDestroy(); }
}
