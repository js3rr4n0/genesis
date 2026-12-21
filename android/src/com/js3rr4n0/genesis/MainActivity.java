package com.js3rr4n0.genesis;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Vibrator;
import android.util.Base64;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.OutputStream;

/** Pantalla única: un WebView que muestra el juego guardado dentro de la app. No usa internet. */
public class MainActivity extends Activity {
  private static final int ABRIR = 1, GUARDAR = 2;
  private WebView web;
  private ValueCallback<Uri[]> elegido;
  private byte[] pendiente;

  @Override
  protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(Color.BLACK);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setVerticalScrollBarEnabled(false);
    web.setHorizontalScrollBarEnabled(false);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowContentAccess(true);
    s.setTextZoom(100);
    s.setSupportZoom(false);
    web.addJavascriptInterface(new Puente(), "Android");
    web.setWebViewClient(new WebViewClient() {
      @Override
      @SuppressWarnings("deprecation")
      public boolean shouldOverrideUrlLoading(WebView v, String url) {
        return !url.startsWith("file:///android_asset/");
      }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override
      public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (elegido != null) elegido.onReceiveValue(null);
        elegido = cb;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        try {
          startActivityForResult(i, ABRIR);
        } catch (ActivityNotFoundException e) {
          elegido = null;
          return false;
        }
        return true;
      }
    });
    setContentView(web);
    pantallaCompleta();
    web.loadUrl("file:///android_asset/index.html");
  }

  /** Lo que el juego puede pedirle al teléfono. */
  private class Puente {
    @JavascriptInterface
    @SuppressWarnings("deprecation")
    public void vibrate(int ms) {
      Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
      if (v != null) v.vibrate(Math.max(1, Math.min(ms, 400)));
    }

    @JavascriptInterface
    public void saveFile(final String nombre, final String tipo, final String base64) {
      final byte[] datos = Base64.decode(base64, Base64.DEFAULT);
      runOnUiThread(new Runnable() {
        @Override
        public void run() {
          pendiente = datos;
          Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
          i.addCategory(Intent.CATEGORY_OPENABLE);
          i.setType(tipo);
          i.putExtra(Intent.EXTRA_TITLE, nombre);
          try {
            startActivityForResult(i, GUARDAR);
          } catch (ActivityNotFoundException e) {
            aviso("No hay una app para guardar archivos.");
          }
        }
      });
    }
  }

  @Override
  protected void onActivityResult(int pedido, int resultado, Intent datos) {
    Uri uri = resultado == RESULT_OK && datos != null ? datos.getData() : null;
    if (pedido == ABRIR && elegido != null) {
      elegido.onReceiveValue(uri == null ? null : new Uri[] {uri});
      elegido = null;
    } else if (pedido == GUARDAR && uri != null && pendiente != null) {
      OutputStream o = null;
      try {
        o = getContentResolver().openOutputStream(uri);
        o.write(pendiente);
        aviso("Archivo guardado.");
      } catch (Exception e) {
        aviso("No se pudo guardar el archivo.");
      } finally {
        try { if (o != null) o.close(); } catch (Exception e) { /* ya cerrado */ }
      }
      pendiente = null;
    }
  }

  private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }

  @SuppressWarnings("deprecation")
  private void pantallaCompleta() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override
  public void onWindowFocusChanged(boolean conFoco) {
    super.onWindowFocusChanged(conFoco);
    if (conFoco) pantallaCompleta();
  }

  /** Atrás cierra paneles y vuelve al mapa; en la portada, sale. */
  @Override
  @SuppressWarnings("deprecation")
  public void onBackPressed() {
    web.evaluateJavascript("(window.goBack?goBack():false)", new ValueCallback<String>() {
      @Override
      public void onReceiveValue(String r) {
        if (!"true".equals(r)) moveTaskToBack(true);
      }
    });
  }

  @Override
  protected void onPause() {
    web.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))", null);
    web.onPause();
    super.onPause();
  }

  @Override
  protected void onResume() {
    super.onResume();
    web.onResume();
    pantallaCompleta();
  }

  @Override
  protected void onDestroy() {
    web.destroy();
    super.onDestroy();
  }
}
