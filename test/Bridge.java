// runs the app's LanLink on a computer: commands in on stdin, events out on stdout
import com.alphamulti.app.LanLink;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public class Bridge {
    public static void main(String[] args) throws Exception {
        java.io.PrintStream out = new java.io.PrintStream(System.out, true, "UTF-8");
        LanLink link = new LanLink((kind, data) -> {
            synchronized (out) {
                out.println(kind + "\t" + data);
            }
        });
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
        String line;
        while ((line = in.readLine()) != null) {
            String[] f = line.split("\t", 2);
            String arg = f.length > 1 ? f[1] : "";
            switch (f[0]) {
                case "host": link.host(); break;
                case "join": link.join(arg); break;
                case "send": link.send(arg); break;
                case "close": link.close(); break;
                case "advertise": link.advertise(arg); break;
                case "find": link.find(); break;
                case "stopFind": link.stopFind(); break;
                default: break;
            }
        }
    }
}
