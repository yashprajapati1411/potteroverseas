import { enquiryMail } from "./enquiry-mail";
import { cookies } from "next/headers";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { query, digest } from "./db";
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function identity() {
  let token = (await cookies()).get("po-session")?.value;
  if (!token) return null;
  const [user] = await query(
    "select email,role from sessions join staff on sessions.staff=staff.email where sessions.id=$1 and expires>now()",
    [hash(token)],
  );
  return user || null;
}
export async function login(email: string, password: string) {
  const [row] = await query("select hash from staff where email=$1", [
    email.toLowerCase(),
  ]);
  const actual = digest(password, row?.hash.split(".")[0]);
  if (!row || !timingSafeEqual(Buffer.from(actual), Buffer.from(row.hash)))
    return false;
  const token = randomBytes(32).toString("hex");
  await query("insert into sessions values ($1,$2,now()+interval '8 hours')", [
    hash(token),
    email.toLowerCase(),
  ]);
  (await cookies()).set("po-session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure:
      process.env.SITE_URL?.startsWith("https://") ||
      !!process.env.VERCEL ||
      (process.env.NODE_ENV === "production" && !process.env.SITE_URL),
    path: "/",
    maxAge: 28800,
  });
  return true;
}
export async function logout() {
  let store = await cookies();
  await query("delete from sessions where id=$1", [
    hash(store.get("po-session")?.value || ""),
  ]);
  store.delete("po-session");
}
export async function limit(key: string, max: number) {
  const [result] = await query(
    "insert into limits values($1,1,now()+interval '10 minutes') on conflict(key) do update set hits=case when limits.until_time<now() then 1 else limits.hits+1 end,until_time=case when limits.until_time<now() then excluded.until_time else limits.until_time end returning hits",
    [hash(key)],
  );
  return result.hits <= max;
}
export function mailSetupIssue() {
  if (!process.env.RESEND_API_KEY?.trim())
    return "Set RESEND_API_KEY on the server.";
  if (!process.env.MAIL_FROM?.trim())
    return "Set MAIL_FROM to a verified sender on the server.";
  return "";
}

export async function notify(ref: string) {
  const issue = mailSetupIssue();
  if (issue) {
    console.error("Enquiry email pending", ref, issue);
    return { salesPending: true, issue };
  }
  const key = process.env.RESEND_API_KEY!.trim(),
    from = process.env.MAIL_FROM!.trim();
  const rows = await query(
    `select o.recipient,e.ref,e.type,e.details,c.name,c.company,c.email,c.country,c.phone,c.whatsapp,
        coalesce((select json_agg(json_build_object('name',i.name,'quantity',i.quantity,'unit',i.unit,'variant',i.variant,'sample',i.sample,'custom',i.custom) order by i.id)
          from enquiry_items i where i.ref=e.ref),'[]') as items
      from outbox o join enquiries e using(ref) join customers c on e.customer=c.id
      where e.ref=$1 and o.sent_at is null order by case when o.recipient='sales' then 0 else 1 end`,
    [ref],
  );
  for (const row of rows) {
    const sales = row.recipient === "sales";
    const body = JSON.stringify({ from, ...enquiryMail(row, sales) });
    let failure = "";
    for (let attempt = 0; attempt < 2; attempt++) {
      let retryable = true;
      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
            "Idempotency-Key": ref + "-" + row.recipient,
          },
          signal: AbortSignal.timeout(5000),
          body,
        });
        const data = await res.json().catch(() => null);
        if (res.ok && typeof data?.id === "string" && data.id.trim()) {
          failure = "";
          break;
        }
        retryable = res.status === 429 || res.status >= 500 || res.ok;
        failure = res.ok
          ? "Email provider returned no message ID."
          : "Resend returned HTTP " +
            res.status +
            ". " +
            ([401, 403].includes(res.status)
              ? "Check API key permissions and domain verification."
              : res.status === 422
                ? "Check the sender and recipient addresses."
                : "Check Resend logs before retrying.");
      } catch {
        failure = "No response from Resend. Check the provider logs and retry.";
      }
      if (!retryable || attempt === 1) break;
      await new Promise((resolve) => setTimeout(resolve, 1100));
    }
    if (failure) {
      console.error("Enquiry email pending", ref, row.recipient, failure);
      return {
        salesPending: sales,
        issue:
          (sales
            ? "Sales notification pending. "
            : "Customer receipt pending. ") + failure,
      };
    }
    await query(
      "update outbox set sent_at=now() where ref=$1 and recipient=$2 and sent_at is null",
      [ref, row.recipient],
    );
  }
  return { salesPending: false, issue: "" };
}
