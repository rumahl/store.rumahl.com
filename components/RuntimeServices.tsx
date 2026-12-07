import type {StoreApp, StoreAppService} from "@/lib/types";

function repositoryOf(image: string): string {
  return image.split("@")[0] ?? image;
}

function roleFor(service: StoreAppService): string {
  const id = service.id.toLocaleLowerCase();
  const image = service.image.toLocaleLowerCase();
  if (id === "main" || id === "app") return "App";
  if (id.includes("database") || id === "db" || image.includes("postgres") || image.includes("mysql") || image.includes("mariadb")) {
    return "Database";
  }
  if (id.includes("cache") || id.includes("redis") || id.includes("valkey") || image.includes("redis") || image.includes("valkey")) {
    return "Cache";
  }
  if (id.includes("worker")) return "Worker";
  if (id.includes("machine") || id.includes("ml") || id.includes("inference")) return "Machine learning";
  return "Service";
}

function nameFor(service: StoreAppService, app: StoreApp): string {
  const id = service.id.toLocaleLowerCase();
  const image = service.image.toLocaleLowerCase();
  if (id === "main" || id === "app") return app.title;
  if (id.includes("database") || id === "db" || image.includes("postgres") || image.includes("mysql") || image.includes("mariadb")) {
    if (image.includes("postgres")) return "PostgreSQL";
    if (image.includes("mariadb")) return "MariaDB";
    if (image.includes("mysql")) return "MySQL";
    return "Database";
  }
  if (id.includes("cache") || id.includes("redis") || id.includes("valkey") || image.includes("redis") || image.includes("valkey")) {
    if (image.includes("valkey")) return "Valkey";
    if (image.includes("redis")) return "Redis";
    return "Cache";
  }
  return service.id.replace(/[._-]+/g, " ").replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

function countLabel(count: number): string {
  return count === 1 ? "1 container" : `${count} containers`;
}

export function RuntimeServices({app}: {app: StoreApp}) {
  const services = app.services ?? [];
  if (app.runtime !== "container" || services.length === 0) return null;
  const supporting = services.filter((service) => service.id !== "main" && service.id !== "app");
  const byId = new Map(services.map((service) => [service.id, service]));

  return <section className="store-app-section store-runtime-services" aria-labelledby="runtime-services-title">
    <div className="store-section-head-inline">
      <h2 id="runtime-services-title">What it installs</h2>
      <span className="store-service-count">{countLabel(services.length)}</span>
    </div>
    <p className="store-section-lead">
      {supporting.length === 0
        ? "The app runs in one container on this device."
        : `Includes ${supporting.length} supporting ${supporting.length === 1 ? "container" : "containers"} alongside the app container.`}
    </p>
    <div className="store-service-grid">
      {services.map((service) => {
        const dependencies = (service.dependsOn ?? []).map((id) => {
          const dependency = byId.get(id);
          return dependency ? nameFor(dependency, app) : id;
        });
        return <article className="store-service-card" key={service.id}>
          <span className="store-service-card__role">{roleFor(service)}</span>
          <strong>{nameFor(service, app)}</strong>
          <code title={service.image}>{repositoryOf(service.image)}</code>
          {dependencies.length ? <small>Starts after {dependencies.join(", ")}</small> : null}
        </article>;
      })}
    </div>
  </section>;
}
