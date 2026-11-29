package com.alphamulti.app;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.LinkedBlockingQueue;

/**
 * Same-network play with no server: one phone listens, the others connect, one message per line.
 * Plain Java with nothing from Android, so it can be tested on any computer.
 */
public class LanLink {
    public interface Events {
        void on(String kind, String data);
    }

    static final int PORT = 47800;
    static final int BEACON = 47801;
    private static final int MAX_PEERS = 8;
    private static final int MAX_LINE = 200_000;

    private final Events events;
    private final List<Peer> peers = new CopyOnWriteArrayList<>();
    private ServerSocket server;
    private Socket dialing;
    private DatagramSocket beacon;
    private DatagramSocket listener;
    // Anything started before the latest close() is stale and must stay quiet.
    private volatile int generation;

    public LanLink(Events events) {
        this.events = events;
    }

    private void emit(int gen, String kind, String data) {
        if (gen == generation) events.on(kind, data);
    }

    private static void start(Runnable r) {
        Thread t = new Thread(r, "alpha-lan");
        t.setDaemon(true);
        t.start();
    }

    private class Peer {
        final Socket socket;
        final int gen;
        final LinkedBlockingQueue<String> out = new LinkedBlockingQueue<>(600);
        Thread writer;
        volatile boolean open = true;

        Peer(Socket socket, int gen, boolean isHost) throws IOException {
            this.socket = socket;
            this.gen = gen;
            socket.setTcpNoDelay(true);
            OutputStream os = socket.getOutputStream();
            writer = new Thread(() -> {
                try {
                    while (open) {
                        os.write((out.take() + "\n").getBytes(StandardCharsets.UTF_8));
                        os.flush();
                    }
                } catch (IOException | InterruptedException e) {
                    drop();
                }
            });
            writer.setDaemon(true);
            writer.start();
            start(() -> {
                try {
                    BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
                    StringBuilder line = new StringBuilder();
                    int c;
                    while (open && (c = in.read()) >= 0) {
                        if (c == '\n') {
                            emit(gen, "msg", line.toString());
                            line.setLength(0);
                        } else if (line.length() < MAX_LINE) {
                            line.append((char) c);
                        } else {
                            break;
                        }
                    }
                } catch (IOException ignored) {
                }
                drop();
                // A guest has only the host; losing it ends the room.
                if (!isHost) emit(gen, "close", "The Wi-Fi connection was lost");
            });
        }

        void send(String text) {
            // A phone that has stopped reading is cut off rather than allowed to fill memory.
            if (open && !out.offer(text)) drop();
        }

        void drop() {
            if (!open) return;
            open = false;
            peers.remove(this);
            writer.interrupt();
            try {
                socket.close();
            } catch (IOException ignored) {
            }
        }
    }

    public synchronized void host() {
        close();
        final int gen = generation;
        try {
            try {
                server = new ServerSocket(PORT);
            } catch (IOException busy) {
                server = new ServerSocket(0);
            }
        } catch (IOException e) {
            start(() -> emit(gen, "close", "Could not open a room on this phone"));
            return;
        }
        final ServerSocket s = server;
        String ip = System.getProperty("alpha.ip", localAddress()); // the override is for tests on a computer
        String shown = s.getLocalPort() == PORT ? ip : ip + ":" + s.getLocalPort();
        start(() -> {
            if (ip.isEmpty()) {
                emit(gen, "close", "Join a Wi-Fi network or turn on the hotspot first");
                return;
            }
            emit(gen, "open", shown);
            while (gen == generation) {
                try {
                    Socket client = s.accept();
                    if (peers.size() >= MAX_PEERS) client.close();
                    else peers.add(new Peer(client, gen, true));
                } catch (IOException e) {
                    return;
                }
            }
        });
    }

    public synchronized void join(String address) {
        close();
        final int gen = generation;
        final Socket socket = new Socket();
        dialing = socket;
        start(() -> {
            try {
                String[] parts = address.trim().split(":");
                int port = parts.length > 1 ? Integer.parseInt(parts[1]) : PORT;
                socket.connect(new InetSocketAddress(parts[0], port), 6000);
                synchronized (LanLink.this) {
                    if (gen != generation) {
                        socket.close();
                        return;
                    }
                    peers.add(new Peer(socket, gen, false));
                }
                emit(gen, "open", "");
            } catch (Exception e) {
                emit(gen, "close", "No room at that address. Check that both phones are on the same Wi-Fi");
            }
        });
    }

    public void send(String text) {
        if (text.indexOf('\n') >= 0) return;
        for (Peer p : peers) p.send(text);
    }

    public synchronized void close() {
        generation++;
        for (Peer p : peers) p.drop();
        try {
            if (server != null) server.close();
            if (dialing != null && !dialing.isConnected()) dialing.close();
        } catch (IOException ignored) {
        }
        server = null;
        dialing = null;
        if (beacon != null) beacon.close();
        beacon = null;
    }

    /** Announce the open room to the local network once a second. */
    public synchronized void advertise(String game) {
        if (server == null) return;
        if (beacon != null) beacon.close();
        final byte[] note = ("ALPHAMULTI1|" + game + "|" + server.getLocalPort()).getBytes(StandardCharsets.UTF_8);
        final DatagramSocket socket;
        try {
            socket = new DatagramSocket();
            socket.setBroadcast(true);
        } catch (IOException e) {
            return;
        }
        beacon = socket;
        start(() -> {
            while (!socket.isClosed()) {
                for (InetAddress to : broadcastAddresses()) {
                    try {
                        socket.send(new DatagramPacket(note, note.length, to, BEACON));
                    } catch (IOException ignored) {
                    }
                }
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    return;
                }
            }
        });
    }

    /** Listen for rooms; each one heard arrives as a "found" event. */
    public synchronized void find() {
        stopFind();
        final DatagramSocket socket;
        try {
            socket = new DatagramSocket(null);
            socket.setReuseAddress(true);
            socket.bind(new InetSocketAddress(BEACON));
        } catch (IOException e) {
            return;
        }
        listener = socket;
        start(() -> {
            byte[] buf = new byte[128];
            while (!socket.isClosed()) {
                try {
                    DatagramPacket p = new DatagramPacket(buf, buf.length);
                    socket.receive(p);
                    String found = describe(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8),
                            p.getAddress().getHostAddress());
                    if (found != null && !socket.isClosed()) events.on("found", found);
                } catch (IOException e) {
                    return;
                }
            }
        });
    }

    /** Turns an announcement into JSON for the page, or null if it is not one of ours. */
    static String describe(String note, String from) {
        String[] f = note.split("\\|");
        if (f.length != 3 || !f[0].equals("ALPHAMULTI1") || !f[1].matches("[a-z]{1,12}") || !f[2].matches("\\d{1,5}")) return null;
        String address = f[2].equals(String.valueOf(PORT)) ? from : from + ":" + f[2];
        return "{\"game\":\"" + f[1] + "\",\"address\":\"" + address + "\"}";
    }

    public synchronized void stopFind() {
        if (listener != null) listener.close();
        listener = null;
    }

    private static List<NetworkInterface> interfaces() {
        try {
            List<NetworkInterface> up = new ArrayList<>();
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces()))
                if (n.isUp() && !n.isLoopback()) up.add(n);
            return up;
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    /** This phone's address on Wi-Fi or on its own hotspot; mobile-data addresses are no use to friends. */
    static String localAddress() {
        String other = "";
        for (NetworkInterface n : interfaces()) {
            String name = n.getName();
            if (name.startsWith("rmnet") || name.startsWith("ccmni") || name.startsWith("tun")) continue;
            for (InetAddress a : Collections.list(n.getInetAddresses())) {
                if (!(a instanceof Inet4Address) || !a.isSiteLocalAddress()) continue;
                if (name.startsWith("wlan") || name.startsWith("ap") || name.startsWith("swlan") || name.startsWith("softap"))
                    return a.getHostAddress();
                other = a.getHostAddress();
            }
        }
        return other;
    }

    private static List<InetAddress> broadcastAddresses() {
        List<InetAddress> list = new ArrayList<>();
        for (NetworkInterface n : interfaces())
            for (InterfaceAddress a : n.getInterfaceAddresses())
                if (a.getBroadcast() != null) list.add(a.getBroadcast());
        try {
            list.add(InetAddress.getByName("255.255.255.255"));
        } catch (IOException ignored) {
        }
        return list;
    }
}
