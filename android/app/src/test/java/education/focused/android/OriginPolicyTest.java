package education.focused.android;

import org.junit.Test;
import static org.junit.Assert.*;

public class OriginPolicyTest {
    @Test public void allowsPlatformDeepLinks() {
        assertTrue(OriginPolicy.isAllowed("https://focused-edu.vercel.app/"));
        assertTrue(OriginPolicy.isAllowed("https://focused-edu.vercel.app/classes?view=upcoming#next"));
        assertTrue(OriginPolicy.isAllowed("https://FOCUSED-EDU.VERCEL.APP:443/exam-prep"));
    }
    @Test public void rejectsOtherOriginsAndCredentials() {
        String[] rejected = { null, "", "http://focused-edu.vercel.app/", "https://focused-edu.vercel.app.evil.test/", "https://evil.focused-edu.vercel.app/", "https://user@focused-edu.vercel.app/", "https://focused-edu.vercel.app@evil.test/", "https://focused-edu.vercel.app:8443/", "https://focused-edu.vercel.app./", "https://focused-edu.vercel.app\\@evil.test/" };
        for (String value : rejected) assertFalse(String.valueOf(value), OriginPolicy.isAllowed(value));
    }
    @Test public void rejectsLocalAndCustomProtocols() {
        String[] rejected = { "file:///sdcard/document", "content://education.focused.android/private", "javascript:alert(1)", "intent://focused-edu.vercel.app/#Intent;end", "data:text/html,test", "https://127.0.0.1/", "//focused-edu.vercel.app/classes", "https://focused-edu.vercel.app/invalid path" };
        for (String value : rejected) assertFalse(value, OriginPolicy.isAllowed(value));
    }
}
