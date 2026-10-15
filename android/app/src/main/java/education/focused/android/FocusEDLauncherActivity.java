package education.focused.android;

import android.content.Intent;
import android.net.Uri;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

public final class FocusEDLauncherActivity extends LauncherActivity {
    @Override
    protected Uri getUrlForIntent(Intent intent) {
        Uri uri = intent == null ? null : intent.getData();
        return uri != null && OriginPolicy.isAllowed(uri.toString()) ? uri : null;
    }

    @Override
    protected boolean isTrustedContentUri(Uri uri) {
        // Uploads use the browser's own picker. This launcher has no native file-sharing bridge.
        return false;
    }
}
