import type {StoreAppService} from "@/lib/types";

/**
 * Store-wide metadata for container services that appear across app packages.
 * A service entry is matched by its declared kind first and by its exact
 * upstream repository second. Exact repositories keep a fork such as Immich's
 * PostgreSQL image from being presented as the standard PostgreSQL service.
 */
export interface StoreServiceFact {
  kind: string;
  name: string;
  summary: string;
  projectUrl: string;
  logo: string;
}

const FACTS: StoreServiceFact[] = [
  {
    kind: "postgresql",
    name: "PostgreSQL",
    summary: "Relational database used by many self-hosted apps for durable structured data.",
    projectUrl: "https://www.postgresql.org/",
    logo: "/services/postgresql.svg",
  },
  {
    kind: "valkey",
    name: "Valkey",
    summary: "Open-source in-memory key/value store used as a cache and message broker.",
    projectUrl: "https://valkey.io/",
    logo: "/services/valkey.svg",
  },
  {
    kind: "redis",
    name: "Redis",
    summary: "In-memory data store used for caches, queues and short-lived application state.",
    projectUrl: "https://redis.io/",
    logo: "/services/redis.svg",
  },
  {
    kind: "mongodb",
    name: "MongoDB",
    summary: "Document database for apps that store flexible, nested records.",
    projectUrl: "https://www.mongodb.com/",
    logo: "/services/mongodb.svg",
  },
  {
    kind: "mariadb",
    name: "MariaDB",
    summary: "Community-developed relational database compatible with MySQL.",
    projectUrl: "https://mariadb.org/",
    logo: "/services/mariadb.svg",
  },
  {
    kind: "mysql",
    name: "MySQL",
    summary: "Relational database used by a broad range of self-hosted applications.",
    projectUrl: "https://www.mysql.com/",
    logo: "/services/mysql.svg",
  },
  {
    kind: "rabbitmq",
    name: "RabbitMQ",
    summary: "Message broker for queues, background jobs and communication between services.",
    projectUrl: "https://www.rabbitmq.com/",
    logo: "/services/rabbitmq.svg",
  },
  {
    kind: "memcached",
    name: "Memcached",
    summary: "Small in-memory cache for speeding up repeated lookups and sessions.",
    projectUrl: "https://memcached.org/",
    logo: "/services/container.svg",
  },
  {
    kind: "minio",
    name: "MinIO",
    summary: "S3-compatible object storage for files, photos and application backups.",
    projectUrl: "https://min.io/",
    logo: "/services/minio.svg",
  },
];

const BY_KIND = new Map(FACTS.map((fact) => [fact.kind, fact]));

const REPOSITORIES = new Map<string, string>([
  ["postgres", "postgresql"],
  ["library/postgres", "postgresql"],
  ["valkey/valkey", "valkey"],
  ["redis", "redis"],
  ["library/redis", "redis"],
  ["mariadb", "mariadb"],
  ["library/mariadb", "mariadb"],
  ["mongo", "mongodb"],
  ["library/mongo", "mongodb"],
  ["mysql", "mysql"],
  ["library/mysql", "mysql"],
  ["rabbitmq", "rabbitmq"],
  ["library/rabbitmq", "rabbitmq"],
  ["memcached", "memcached"],
  ["library/memcached", "memcached"],
  ["minio/minio", "minio"],
]);

export function serviceKindForImage(image: string): string | null {
  const repository = image.split("@")[0].replace(/^docker\.io\//, "").replace(/^quay\.io\//, "");
  return REPOSITORIES.get(repository) ?? null;
}

export function serviceFact(service: Pick<StoreAppService, "id" | "image" | "kind">): StoreServiceFact | null {
  if (service.kind) return BY_KIND.get(service.kind) ?? null;
  const kind = serviceKindForImage(service.image);
  return kind ? BY_KIND.get(kind) ?? null : null;
}

export function serviceFactForKind(kind: string): StoreServiceFact | null {
  return BY_KIND.get(kind) ?? null;
}
