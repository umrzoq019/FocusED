package education.focused.android;

import java.net.URI;
import java.net.URISyntaxException;

final class OriginPolicy {
    private OriginPolicy() {}

    static boolean isAllowed(String value) {
        if (value == null || value.indexOf('\\') >= 0) return false;
        try {
            URI uri = new URI(value);
            return "https".equalsIgnoreCase(uri.getScheme())
                && "focused-edu.vercel.app".equalsIgnoreCase(uri.getHost())
                && uri.getRawUserInfo() == null
                && (uri.getPort() == -1 || uri.getPort() == 443);
        } catch (URISyntaxException error) {
            return false;
        }
    }
}
