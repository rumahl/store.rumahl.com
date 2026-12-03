import type {NextConfig} from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      {source: "/apps/app.adguardhome", destination: "/apps/com.adguard.home.server", permanent: true},
      {source: "/apps/app.hermesagent", destination: "/apps/com.nousresearch.hermes.server", permanent: true},
      {source: "/apps/app.homeassistant", destination: "/apps/io.home-assistant.app", permanent: true},
      {source: "/apps/app.jellyfin", destination: "/apps/org.jellyfin.server", permanent: true},
      {source: "/apps/app.nextcloud", destination: "/apps/com.nextcloud.server", permanent: true},
      {source: "/apps/app.nginxproxymanager", destination: "/apps/com.nginxproxymanager.server", permanent: true},
      {source: "/apps/app.ollama", destination: "/apps/com.ollama.server", permanent: true},
      {source: "/apps/app.openwebui", destination: "/apps/com.openwebui.app", permanent: true},
      {source: "/apps/app.paperlessngx", destination: "/apps/com.paperless-ngx.server", permanent: true},
      {source: "/apps/app.pihole", destination: "/apps/net.pi-hole.server", permanent: true},
      {source: "/apps/app.tailscale", destination: "/apps/com.tailscale.server", permanent: true},
    ];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        {key: "X-Content-Type-Options", value: "nosniff"},
        {key: "X-Frame-Options", value: "DENY"},
        {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
        {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
        {key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains"},
      ],
    }];
  },
};

export default nextConfig;
