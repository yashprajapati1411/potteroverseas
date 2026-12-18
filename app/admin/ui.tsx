"use client";
import { useState, useEffect } from "react";
import { statusList } from "@/lib/catalogue";
async function api(action: string, body?: unknown) {
  const r = await fetch(
    "/api/" + action,
    body === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  let x = await r.json();
  if (!r.ok) throw Error(x.error);
  return x;
}
const blanks: Record<string, any> = {
  products: {
    id: "",
    name: "",
    category: "",
    description: "",
    source: "",
    verification: "Pending",
    published: false,
    featured: false,
    images: [],
    model: "",
    document: "",
    variants: [],
    applications: [],
    accessories: [],
    specs: { Material: "" },
  },
  categories: { id: "", name: "", description: "", image: "" },
  faq: { id: "", question: "", answer: "" },
  article: { id: "", title: "", image: "", body: "" },
  market: { id: "", country: "", region: "", lat: 0, lng: 0, confirmed: false },
  certificate: { id: "", title: "", file: "", expires: "" },
};
type Row = Record<string, any>;
function exportCSV(rows: Row[]) {
  const fields = [
    "ref",
    "created_at",
    "type",
    "status",
    "assignee",
    "name",
    "email",
    "company",
    "phone",
    "whatsapp",
    "country",
    "details",
    "items",
    "notes",
  ];
  const cell = (x: unknown) =>
    '"' +
    String(typeof x === "object" ? JSON.stringify(x) : x)
      .replace(/^(?=\s*[=+@-])/, "'")
      .replaceAll('"', '""') +
    '"';
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      [
        [
          fields.join(","),
          ...rows.map((r) => fields.map((k) => cell(r[k])).join(",")),
        ].join("\r\n"),
      ],
      { type: "text/csv" },
    ),
  );
  link.download = "enquiries.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
export function Dashboard({ signedIn }: { signedIn: boolean }) {
  let [data, set] = useState<Row>(),
    [tab, go] = useState("Enquiries"),
    [search, filter] = useState(""),
    [status, choose] = useState(""),
    [message, say] = useState(""),
    [id, select] = useState(""),
    [version, bump] = useState(0);
  async function refresh() {
    set(await api("admin"));
    bump((v) => v + 1);
  }
  useEffect(() => {
    if (signedIn) refresh().catch((e) => say(e.message));
  }, []);
  async function run(action: string, body: unknown) {
    say("Working…");
    try {
      const outcome = await api(action, body);
      if (["login", "logout"].includes(action)) {
        location.reload();
        return;
      }
      await refresh();
      say(
        action === "retry"
          ? outcome.issue || "No pending notifications remain for this enquiry."
          : "Saved",
      );
      if (action === "delete") select("");
    } catch (e) {
      say(String(e));
    }
  }
  if (!data)
    return (
      <>
        <h1>Staff sign in</h1>
        <p role="status">{message}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("login", Object.fromEntries(new FormData(e.currentTarget)));
          }}
        >
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input name="password" type="password" required />
          </label>
          <button className="btn">Sign in</button>
        </form>
      </>
    );
  const rows: Row[] = data.enquiries.filter(
    (x: Row) =>
      (!status || x.status === status) &&
      JSON.stringify(x).toLowerCase().includes(search.toLowerCase()),
  );
  const records: Row[] =
    tab === "Enquiries" || tab === "Analytics"
      ? []
      : tab === "settings"
        ? [data.admin.settings]
        : data.admin[tab];
  const current = records.find((x) => x.id === id) || records[0];
  return (
    <>
      <div className="spread">
        <h1>Dashboard</h1>
        <button className="btn outline" onClick={() => run("logout", {})}>
          Sign out
        </button>
      </div>
      {data.mailIssue && (
        <p role="alert">
          Outgoing email is disabled. {data.mailIssue} After configuration,
          retry pending emails below.
        </p>
      )}
      <div className="adminNav">
        {[
          "Enquiries",
          ...(data.admin ? ["Analytics"] : []),
          ...Object.keys(data.admin || {}),
        ].map((k) => (
          <button
            className={tab === k ? "active" : ""}
            key={k}
            onClick={() => {
              go(k);
              select("");
              say("");
            }}
          >
            {k}
          </button>
        ))}
      </div>
      <strong role="status">{message}</strong>
      {tab === "Analytics" ? (
        <section>
          <div className="spread">
            <h2>Last 30 days</h2>
            <button
              className="textlink"
              onClick={() => refresh().catch((e) => say(e.message))}
            >
              Refresh
            </button>
          </div>
          <p>
            Visits and actions count events from visitors who allowed analytics.
            Browser errors are counted independently. Repeated events count
            separately.
          </p>
          {["Visits and actions", "Browser errors"].map((title, index) => {
            const groups = data.metrics.filter(
              (row: Row) => row.event.endsWith("_error") === Boolean(index),
            );
            return (
              <div key={title} style={{ overflowX: "auto" }}>
                <h3>{title}</h3>
                {groups.length ? (
                  <table aria-label={title}>
                    <thead>
                      <tr>
                        <th>Event</th>
                        <th>Page group</th>
                        <th>Count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {groups.map((row: Row) => (
                        <tr key={row.event + "-" + row.page}>
                          <td>{row.event.replaceAll("_", " ")}</td>
                          <td>{row.page}</td>
                          <td>{row.hits}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No events recorded in this period.</p>
                )}
              </div>
            );
          })}
        </section>
      ) : tab === "Enquiries" ? (
        <>
          <div className="row">
            <input
              type="search"
              aria-label="Search enquiries"
              placeholder="Find a company, reference or product"
              value={search}
              onChange={(e) => filter(e.target.value)}
            />
            <select
              aria-label="Status"
              value={status}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">All statuses</option>
              {statusList.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button className="btn" onClick={() => exportCSV(rows)}>
              Export CSV
            </button>
            <button onClick={() => refresh()}>Refresh</button>
          </div>
          <p>{rows.length} enquiries</p>
          {rows.map((r) => (
            <details key={r.ref}>
              <summary>
                {r.ref} · {r.company} · {r.type} · {r.status}
                {r.sales_pending
                  ? " · Sales email pending"
                  : Number(r.pending) > 0
                    ? " · Customer receipt pending"
                    : ""}
              </summary>
              <p>
                {r.created_at} · {r.name} · {r.email} · {r.country} · {r.phone}{" "}
                · {r.whatsapp}
              </p>
              {Object.entries(r.details).map(([k, v]) =>
                v ? (
                  <p key={k}>
                    {k} — {String(v)}
                  </p>
                ) : null,
              )}
              {r.items.map((i: Row) => (
                <p key={i.id}>
                  {i.name} · {i.variant} · {i.quantity} {i.unit}{" "}
                  {i.sample ? " · Sample requested" : ""} {i.custom}
                </p>
              ))}
              {Number(r.pending) > 0 && (
                <button
                  className="textlink"
                  onClick={() => run("retry", { ref: r.ref })}
                >
                  Retry pending email ({r.pending})
                </button>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run("status", {
                    ref: r.ref,
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                  });
                }}
              >
                <label>
                  Status
                  <select name="status" defaultValue={r.status}>
                    {statusList.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Assigned to
                  <input name="assignee" defaultValue={r.assignee} />
                </label>
                <label>
                  Internal notes
                  <textarea rows={4} name="notes" defaultValue={r.notes} />
                </label>
                <button className="btn">Update enquiry</button>
              </form>
            </details>
          ))}
        </>
      ) : (
        <section>
          {tab !== "settings" && (
            <div className="row">
              <select
                aria-label="Choose record"
                value={id || current?.id || "new-"}
                onChange={(e) => select(e.target.value)}
              >
                {records.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name || r.title || r.question || r.country} ({r.id})
                  </option>
                ))}
                <option value="new-">Create new record</option>
              </select>
              <button className="textlink" onClick={() => select("new-")}>
                Create new
              </button>
            </div>
          )}
          <Editor
            key={tab + id + version}
            initial={id === "new-" || !current ? blanks[tab] : current}
            save={(row: Row) =>
              run("save", { table: tab, row }).then(() => select(row.id))
            }
            remove={() => {
              if (confirm("Delete this record?"))
                run("delete", { table: tab, row: current });
            }}
          />
        </section>
      )}
    </>
  );
}
function Editor({
  initial,
  save,
  remove,
}: {
  initial: Row;
  save: (row: Row) => void;
  remove: () => void;
}) {
  const [files, update] = useState(""),
    [error, say] = useState("");
  return (
    <>
      <label>
        Upload a public image, static PDF or GLB up to 4 MB
        <input
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.pdf,.glb"
          onChange={async (e) => {
            let f = e.target.files?.[0];
            if (!f) return;
            update("Uploading…");
            try {
              let r = await fetch("/api/upload", {
                method: "POST",
                headers: {
                  "Content-Type": f.name.toLowerCase().endsWith(".glb")
                    ? "model/gltf-binary"
                    : f.type,
                },
                body: f,
              });
              let x = await r.json();
              update(x.url || x.error);
            } catch {
              update("Upload failed.");
            }
          }}
        />
      </label>
      <p>
        Copy the uploaded path into the appropriate field. Use JSON for lists
        and specifications. Product accessories use product IDs.
      </p>
      <code>{files}</code>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          let fields = new FormData(e.currentTarget),
            row: Row = {};
          try {
            for (let [key, v] of Object.entries(initial)) {
              let value = String(fields.get(key) || "");
              row[key] =
                typeof v === "boolean"
                  ? !!value
                  : typeof v === "number"
                    ? Number(value)
                    : typeof v === "string"
                      ? value
                      : JSON.parse(value);
            }
            say("");
            save(row);
          } catch {
            say("Check the JSON in the lists or specifications.");
          }
        }}
      >
        {Object.entries(initial).map(([k, v]) => (
          <label key={k}>
            {k}
            {typeof v === "boolean" ? (
              <input name={k} type="checkbox" defaultChecked={v} />
            ) : typeof v === "object" ? (
              <textarea
                name={k}
                rows={k === "specs" ? 12 : 4}
                defaultValue={JSON.stringify(v, null, 2)}
              />
            ) : ["body", "answer", "intro", "description"].includes(k) ? (
              <textarea name={k} rows={5} defaultValue={v} />
            ) : (
              <input
                type={
                  typeof v === "number"
                    ? "number"
                    : k === "expires"
                      ? "date"
                      : "text"
                }
                step="any"
                name={k}
                defaultValue={v}
                readOnly={k === "id" && !!v}
              />
            )}
          </label>
        ))}
        <p role="alert">{error}</p>
        <div className="row">
          <button className="btn">Save changes</button>
          {initial.id && initial.id !== "site" && (
            <button type="button" onClick={remove}>
              Delete record
            </button>
          )}
        </div>
      </form>
    </>
  );
}
