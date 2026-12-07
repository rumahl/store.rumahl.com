import type {StoreAppService} from "@/lib/types";

/**
 * Store-wide metadata for container services that appear across app packages.
 * A service entry is matched by its declared id first and by its image
 * repository second, so an app can use a different service id for the same
 * upstream container.
 */
export interface StoreServiceFact {
  name: string;
  summary: string;
  projectUrl: string;
  logo: string;
}

const FACTS: Array<StoreServiceFact & {ids: string[]; image: RegExp}> = [
  {
    name: "PostgreSQL",
    summary: "Relational database used by many self-hosted apps for durable structured data.",
    projectUrl: "https://www.postgresql.org/",
    logo: "/services/postgresql.svg",
    ids: ["database", "db", "postgres", "postgresql"],
    image: /(^|\/)(postgres|postgresql)([-/@:]|$)/i,
  },
  {
    name: "Valkey",
    summary: "Open-source in-memory key/value store used as a cache and message broker.",
    projectUrl: "https://valkey.io/",
    logo: "/services/valkey.svg",
    ids: ["cache", "valkey"],
    image: /(^|\/)valkey([-/@:]|$)/i,
  },
  {
    name: "Redis",
    summary: "In-memory data store used for caches, queues and short-lived application state.",
    projectUrl: "https://redis.io/",
    logo: "/services/redis.svg",
    ids: ["redis"],
    image: /(^|\/)redis([-/@:]|$)/i,
  },
  {
    name: "MariaDB",
    summary: "Community-developed relational database compatible with MySQL.",
    projectUrl: "https://mariadb.org/",
    logo: "/services/mariadb.svg",
    ids: ["mariadb"],
    image: /(^|\/)mariadb([-/@:]|$)/i,
  },
  {
    name: "MySQL",
    summary: "Relational database used by a broad range of self-hosted applications.",
    projectUrl: "https://www.mysql.com/",
    logo: "/services/mysql.svg",
    ids: ["mysql"],
    image: /(^|\/)mysql([-/@:]|$)/i,
  },
  {
    name: "RabbitMQ",
    summary: "Message broker for queues, background jobs and communication between services.",
    projectUrl: "https://www.rabbitmq.com/",
    logo: "/services/rabbitmq.svg",
    ids: ["rabbitmq", "queue"],
    image: /(^|\/)rabbitmq([-/@:]|$)/i,
  },
  {
    name: "Memcached",
    summary: "Small in-memory cache for speeding up repeated lookups and sessions.",
    projectUrl: "https://memcached.org/",
    logo: "/services/container.svg",
    ids: ["memcached"],
    image: /(^|\/)memcached([-/@:]|$)/i,
  },
  {
    name: "MinIO",
    summary: "S3-compatible object storage for files, photos and application backups.",
    projectUrl: "https://min.io/",
    logo: "/services/minio.svg",
    ids: ["minio", "object-storage"],
    image: /(^|\/)minio([-/@:]|$)/i,
  },
];

export function serviceFact(service: Pick<StoreAppService, "id" | "image">): StoreServiceFact | null {
  const id = service.id.toLocaleLowerCase();
  const image = service.image.toLocaleLowerCase();
  const byId = FACTS.find((fact) => fact.ids.includes(id));
  if (byId) return byId;
  return FACTS.find((fact) => fact.image.test(image)) ?? null;
}
